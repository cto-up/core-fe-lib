// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { fromMarkdown, toMarkdown } from "../../../markdown";
import { templateExtensions, toggleSectionAi } from "./template";

const variables = [
  { name: "team", label: "Meeting's team", about: "Such as Core" },
  { name: "previous-page", label: "Previous page", about: "The last one" },
];
const words = {
  hint: "Hint",
  hintPlaceholder: "What to write here",
  addHint: "Add a hint",
  aiOn: "AI notes write here",
  aiOff: "People only",
  aiSwitch: (h: string) => `AI notes write in ${h}`,
  aiAbout: "",
  noHeadings: "No headings",
  remove: "Remove",
  unknown: "Not known",
};

let editor: Editor | undefined;
afterEach(() => {
  editor?.destroy();
  editor = undefined;
  document.body.innerHTML = "";
});
function open(markdown: string) {
  editor = new Editor({
    element: document.body.appendChild(document.createElement("div")),
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      ...templateExtensions(
        () => variables,
        () => words
      ),
    ],
    content: fromMarkdown(markdown, undefined, {
      variables: variables.map((v) => v.name),
    }),
  });
  return editor;
}
const saved = (e: Editor) => toMarkdown(e.getJSON());
const all = (e: Editor, css: string) => [
  ...e.view.dom.querySelectorAll<HTMLElement>(css),
];
const enter = (e: Editor) =>
  e.view.someProp("handleKeyDown", (f) =>
    f(e.view, new KeyboardEvent("keydown", { key: "Enter" }))
  );
const typed = (e: Editor, text: string) =>
  e.view.dispatch(e.state.tr.insertText(text));

describe("a template's editor", () => {
  it("names a value instead of showing its code", () => {
    const e = open("For {{team}}");
    const chip = all(e, ".md-variable")[0]!;
    expect(chip.textContent).toBe("Meeting's team");
    expect(chip.title).toBe("Such as Core");
    expect(saved(e)).toBe("For {{team}}");
  });

  it("turns a code typed by hand into its object, and marks one nobody knows", () => {
    const e = open("For ");
    e.commands.setTextSelection(e.state.doc.content.size - 1);
    typed(e, "{{team}} and {{taem}}");
    expect(all(e, ".md-variable")).toHaveLength(1);
    expect(all(e, ".md-variable-unknown")[0]!.textContent).toBe("{{taem}}");
    expect(saved(e)).toBe("For{{team}} and {{taem}}");
  });

  it("switches AI notes off for one section, and on again", () => {
    const e = open("## News\n\nA\n\n## Debrief\n\nB");
    const debrief = () => all(e, ".md-ai-switch")[1]!;
    expect(debrief().getAttribute("aria-label")).toBe(
      "AI notes write in Debrief"
    );
    expect(debrief().getAttribute("aria-checked")).toBe("true");
    debrief().click();
    expect(saved(e)).toBe("## News\n\nA\n\n## Debrief\n<!-- ai: off -->\n\nB");
    expect(debrief().textContent).toBe("People only");
    expect(document.activeElement).toBe(debrief());
    debrief().click();
    expect(saved(e)).toBe("## News\n\nA\n\n## Debrief\n\nB");
  });

  it("switches the caret's section from the keyboard", () => {
    const e = open("## News\n\nA\n\n## Debrief\n\nB");
    e.commands.setTextSelection(e.state.doc.content.size - 1);
    expect(toggleSectionAi(e)).toBe(true);
    expect(saved(e)).toContain("## Debrief\n<!-- ai: off -->");
    expect(toggleSectionAi(open("No heading"))).toBe(false);
  });

  it("offers a hint only where a section is empty, and writes in it", () => {
    const e = open("## News\n\n## Topics\n\nA\n\n## Next");
    expect(all(e, ".md-hint-add")).toHaveLength(2);
    all(e, ".md-hint-add")[0]!.click();
    typed(e, "One line per thing");
    expect(all(e, ".md-hint-add")).toHaveLength(1);
    expect(saved(e)).toBe(
      "## News\n\n{{hint: One line per thing}}\n\n## Topics\n\nA\n\n## Next"
    );
  });

  it("goes on under a hint with Enter, and leaves an empty one", () => {
    const e = open("## News\n\n{{hint: Ab}}");
    e.commands.setTextSelection(e.state.doc.content.size - 1);
    enter(e);
    typed(e, "Text");
    expect(saved(e)).toBe("## News\n\n{{hint: Ab}}\n\nText");
    const empty = open("## News");
    all(empty, ".md-hint-add")[0]!.click();
    enter(empty);
    typed(empty, "Text");
    expect(saved(empty)).toBe("## News\n\nText");
  });

  it("reads a hint and a mark pasted as text", () => {
    const e = open("## News\n\nA");
    e.commands.insertContentAt(e.state.doc.content.size, [
      {
        type: "paragraph",
        content: [{ type: "text", text: "<!-- ai: off -->" }],
      },
      {
        type: "paragraph",
        content: [{ type: "text", text: "{{hint: One line}}" }],
      },
    ]);
    expect(all(e, ".md-template-hint")[0]!.textContent).toBe("One line");
    expect(all(e, ".md-ai-switch")[0]!.textContent).toBe("People only");
  });

  it("shows and removes the rule that AI notes add no heading", () => {
    const e = open("<!-- ai: no-added-headings -->\n\n## A");
    all(e, ".md-template-rule-remove")[0]!.click();
    expect(saved(e)).toBe("## A");
  });
});
