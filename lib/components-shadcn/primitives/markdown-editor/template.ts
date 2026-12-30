import { Extension, Node, mergeAttributes, type Editor } from "@tiptap/core";
import {
  Plugin,
  TextSelection,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";
import { hintOf } from "../../../markdown/hints";
import { AI_OFF, variableText, variablesIn } from "../../../markdown/template";

/** A value the page is filled with when it is made: {{name}} in Markdown. */
export interface TemplateVariable {
  name: string;
  label: string;
  /** What it becomes, on its tooltip. */
  about: string;
}

export interface TemplateWords {
  hint: string;
  hintPlaceholder: string;
  addHint: string;
  aiOn: string;
  aiOff: string;
  /** The switch's name: aiSwitch("News"). */
  aiSwitch: (heading: string) => string;
  aiAbout: string;
  noHeadings: string;
  remove: string;
  unknown: string;
}

const button = (className: string, label: string) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = className;
  el.textContent = label;
  // The editor keeps its selection.
  el.addEventListener("mousedown", (e) => e.preventDefault());
  return el;
};

interface Section {
  pos: number;
  heading: PMNode;
  /** Nothing but empty lines under it. */
  empty: boolean;
}

/** The "##" sections of a template: those AI notes fill, or leave. */
export function templateSections(doc: PMNode): Section[] {
  const out: Section[] = [];
  let open: Section | null = null;
  doc.forEach((node, pos) => {
    if (node.type.name !== "heading") {
      if (open && (node.type.name !== "paragraph" || node.content.size))
        open.empty = false;
      return;
    }
    if (open && node.attrs.level > 2) open.empty = false;
    if (node.attrs.level > 2) return;
    open = node.attrs.level === 2 ? { pos, heading: node, empty: true } : null;
    if (open) out.push(open);
  });
  return out;
}

const setAiOff = (tr: Transaction, pos: number, off: boolean) =>
  tr.setNodeAttribute(pos, "aiOff", off);

/** Turns the switch of the section holding the caret; false outside one. */
export function toggleSectionAi(editor: Editor): boolean {
  const { state, view } = editor;
  const section = templateSections(state.doc)
    .filter((s) => s.pos < state.selection.from)
    .pop();
  if (!section) return false;
  view.dispatch(setAiOff(state.tr, section.pos, !section.heading.attrs.aiOff));
  return true;
}

/** Puts an empty hint under the heading at pos, the caret in it. */
function addHint(view: EditorView, pos: number) {
  const { doc, tr, schema } = view.state;
  const at = pos + doc.nodeAt(pos)!.nodeSize;
  const next = doc.nodeAt(at);
  const line = next?.type.name === "paragraph" && !next.content.size;
  tr.replaceWith(
    at,
    line ? at + next.nodeSize : at,
    schema.nodes.templateHint!.create()
  );
  view.dispatch(tr.setSelection(TextSelection.create(tr.doc, at + 1)));
  view.focus();
}

/** The line under a heading: its AI notes switch and, while its section is
 * empty, Add a hint. */
function sectionTools(
  view: EditorView,
  getPos: () => number | undefined,
  section: Section,
  index: number,
  words: TemplateWords
): HTMLElement {
  const row = document.createElement("div");
  row.className = "md-section-tools";
  row.contentEditable = "false";
  // The widget sits after its heading.
  const headingPos = () => {
    const at = getPos();
    return at === undefined
      ? null
      : at - view.state.doc.resolve(at).nodeBefore!.nodeSize;
  };
  const off = !!section.heading.attrs.aiOff;
  const ai = button("md-ai-switch", off ? words.aiOff : words.aiOn);
  ai.setAttribute("role", "switch");
  ai.setAttribute("aria-checked", String(!off));
  ai.setAttribute("aria-label", words.aiSwitch(section.heading.textContent));
  ai.title = words.aiAbout;
  ai.dataset.test = "md-ai-switch";
  ai.addEventListener("click", () => {
    const pos = headingPos();
    if (pos === null) return;
    view.dispatch(setAiOff(view.state.tr, pos, !off));
    view.dom.querySelectorAll<HTMLElement>(".md-ai-switch")[index]?.focus();
  });
  row.append(ai);
  if (section.empty) {
    const add = button("md-hint-add", words.addHint);
    add.dataset.test = "md-hint-add";
    add.addEventListener("click", () => {
      const pos = headingPos();
      if (pos !== null) addHint(view, pos);
    });
    row.append(add);
  }
  return row;
}

/** Codes typed or pasted as text become what they stand for. */
function readCodes(
  state: EditorState,
  names: readonly string[]
): Transaction | null {
  const { tr, schema, doc } = state;
  doc.forEach((node, offset) => {
    if (node.type.name !== "paragraph") return;
    const pos = tr.mapping.map(offset);
    const hint = hintOf(node.textContent);
    if (hint) {
      const caret = state.selection.$from.parent === node;
      tr.replaceWith(
        pos,
        pos + node.nodeSize,
        schema.nodes.templateHint!.create(null, schema.text(hint))
      );
      if (caret)
        tr.setSelection(TextSelection.create(tr.doc, pos + 1 + hint.length));
      return;
    }
    if (node.textContent.trim() !== AI_OFF) return;
    const section = templateSections(tr.doc)
      .filter((s) => s.pos < pos)
      .pop();
    if (!section) return;
    setAiOff(tr, section.pos, true);
    tr.delete(pos + 1, pos + node.nodeSize - 1);
  });
  const variable = schema.nodes.templateVariable!;
  const found: { from: number; to: number; node: PMNode }[] = [];
  tr.doc.descendants((node, pos, parent) => {
    if (
      !node.isText ||
      !parent?.type.contentMatch.matchType(variable) ||
      node.marks.some((m) => m.type.name === "code")
    )
      return;
    for (const v of variablesIn(node.text!, names))
      found.push({
        from: pos + v.from,
        to: pos + v.to,
        node: variable.create({ name: v.name }, null, node.marks),
      });
  });
  for (const f of found.reverse()) tr.replaceWith(f.from, f.to, f.node);
  return tr.docChanged ? tr : null;
}

const HREF_VARIABLE = /\{\{([a-z][a-z-]*)\}\}/;
const LEFT_CODE = /\{\{[^{}]*\}\}/g;

function decorations(
  state: EditorState,
  variables: TemplateVariable[],
  words: TemplateWords
): DecorationSet {
  const out: Decoration[] = [];
  templateSections(state.doc).forEach((s, i) =>
    out.push(
      Decoration.widget(
        s.pos + s.heading.nodeSize,
        (view, getPos) => sectionTools(view, getPos, s, i, words),
        {
          side: -1,
          key: [
            i,
            s.heading.textContent,
            s.heading.attrs.aiOff,
            s.empty,
          ].join(),
          ignoreSelection: true,
          stopEvent: () => true,
        }
      )
    )
  );
  state.doc.descendants((node, pos) => {
    if (node.type.name === "templateHint" && !node.content.size)
      out.push(
        Decoration.node(pos, pos + node.nodeSize, {
          "data-placeholder": words.hintPlaceholder,
        })
      );
    if (!node.isText || node.marks.some((m) => m.type.name === "code")) return;
    const href = node.marks.find((m) => m.type.name === "link")?.attrs.href;
    const name = HREF_VARIABLE.exec(String(href ?? ""))?.[1];
    const known = variables.find((v) => v.name === name);
    if (known)
      out.push(
        Decoration.inline(pos, pos + node.nodeSize, {
          class: "md-variable-link",
          title: known.about,
        })
      );
    // A code the page would show as written: a typing mistake.
    for (const m of node.text!.matchAll(LEFT_CODE))
      out.push(
        Decoration.inline(pos + m.index, pos + m.index + m[0].length, {
          class: "md-variable-unknown",
          title: words.unknown,
        })
      );
  });
  return DecorationSet.create(state.doc, out);
}

/** A page template's own objects (markdown/template.ts). */
export function templateExtensions(
  variables: () => TemplateVariable[],
  words: () => TemplateWords
) {
  const known = (name: unknown) => variables().find((v) => v.name === name);

  const Variable = Node.create({
    name: "templateVariable",
    group: "inline",
    inline: true,
    atom: true,
    addAttributes: () => ({
      name: {
        default: "",
        parseHTML: (el: HTMLElement) => el.dataset.templateVariable,
        renderHTML: (a: Record<string, unknown>) => ({
          "data-template-variable": a.name,
        }),
      },
    }),
    parseHTML: () => [{ tag: "span[data-template-variable]" }],
    renderHTML: ({ node, HTMLAttributes }) => [
      "span",
      mergeAttributes(HTMLAttributes, {
        class: "md-variable",
        title: known(node.attrs.name)?.about ?? "",
      }),
      known(node.attrs.name)?.label ?? String(node.attrs.name),
    ],
    renderText: ({ node }) => variableText(String(node.attrs.name)),
  });

  const Hint = Node.create({
    name: "templateHint",
    group: "block",
    content: "text*",
    marks: "",
    priority: 200,
    parseHTML: () => [{ tag: "p[data-template-hint]", priority: 100 }],
    renderHTML: ({ HTMLAttributes }) => [
      "p",
      mergeAttributes(HTMLAttributes, {
        "data-template-hint": "",
        "data-label": words().hint,
        class: "md-template-hint",
      }),
      0,
    ],
    addKeyboardShortcuts() {
      const here = () =>
        this.editor.state.selection.$from.parent.type.name === this.name;
      return {
        // A hint is one line: Enter goes on under it, or leaves an empty one.
        Enter: () => {
          if (!here()) return false;
          const { $from } = this.editor.state.selection;
          return $from.parent.content.size
            ? this.editor
                .chain()
                .insertContentAt($from.after(), { type: "paragraph" })
                .setTextSelection($from.after() + 1)
                .run()
            : this.editor.commands.setNode("paragraph");
        },
        Backspace: () => {
          const { $from, empty } = this.editor.state.selection;
          return (
            here() &&
            empty &&
            !$from.parentOffset &&
            this.editor.commands.setNode("paragraph")
          );
        },
      };
    },
  });

  const NoHeadings = Node.create({
    name: "templateNoHeadings",
    group: "block",
    atom: true,
    parseHTML: () => [{ tag: "div[data-template-no-headings]" }],
    renderHTML: () => [
      "div",
      { "data-template-no-headings": "", class: "md-template-rule" },
      words().noHeadings,
    ],
    addNodeView: () => (view) => {
      const dom = document.createElement("div");
      dom.className = "md-template-rule";
      dom.append(words().noHeadings);
      const remove = button("md-template-rule-remove", words().remove);
      remove.addEventListener("click", () => {
        const pos = view.getPos();
        if (typeof pos === "number")
          view.editor.commands.deleteRange({ from: pos, to: pos + 1 });
      });
      dom.append(remove);
      return { dom, stopEvent: (e) => e.target === remove };
    },
  });

  const Marks = Extension.create({
    name: "templateMarks",
    addGlobalAttributes: () => [
      {
        types: ["heading"],
        attributes: {
          aiOff: {
            default: false,
            keepOnSplit: false,
            parseHTML: (el: HTMLElement) => el.hasAttribute("data-ai-off"),
            renderHTML: (a: Record<string, unknown>) =>
              a.aiOff ? { "data-ai-off": "" } : {},
          },
        },
      },
    ],
    addProseMirrorPlugins: () => [
      new Plugin({
        appendTransaction: (trs, _old, state) =>
          trs.some((tr) => tr.docChanged)
            ? readCodes(
                state,
                variables().map((v) => v.name)
              )
            : null,
        props: {
          decorations: (state) => decorations(state, variables(), words()),
        },
      }),
    ],
  });

  return [Variable, Hint, NoHeadings, Marks];
}
