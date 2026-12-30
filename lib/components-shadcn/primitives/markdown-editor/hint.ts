import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";
import { hintOf } from "../../../markdown/hints";

// The empty top-level paragraph holding the caret carries a hint, which CSS
// shows (data-hint) while the editor has focus, or always when it is the only line.
export function emptyLineHint(text: () => string) {
  return Extension.create({
    name: "emptyLineHint",
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          decorations(state) {
            const first = state.doc.firstChild;
            // An empty document (office#688): its only line carries the hint
            // wherever the selection sits, so a new page says where to write.
            if (
              state.doc.childCount === 1 &&
              first?.type.name === "paragraph" &&
              !first.content.size &&
              !first.attrs.hint
            )
              return DecorationSet.create(state.doc, [
                Decoration.node(0, first.nodeSize, {
                  class: "md-hint",
                  "data-hint": text(),
                }),
              ]);
            const { $from, empty } = state.selection;
            const node = $from.parent;
            if (
              !empty ||
              $from.depth !== 1 ||
              node.type.name !== "paragraph" ||
              node.content.size ||
              shownHints(state.doc).has($from.before())
            )
              return null;
            const at = $from.before();
            return DecorationSet.create(state.doc, [
              Decoration.node(at, at + node.nodeSize, {
                class: "md-hint",
                "data-hint": text(),
              }),
            ]);
          },
        },
      }),
    ],
  });
}

/**
 * Where the hints to show are: a hint shows while its section, up to the next
 * heading of the same or a higher level, holds nothing else.
 */
export function shownHints(doc: PMNode): Set<number> {
  const shown = new Set<number>();
  let level = 0;
  let filled = false;
  let hints: number[] = [];
  const close = () => {
    if (!filled) hints.forEach((pos) => shown.add(pos));
  };
  doc.forEach((node, pos) => {
    if (node.type.name === "heading") {
      const next = node.attrs.level as number;
      // A deeper heading is something the section holds.
      if (level && next > level) filled = true;
      close();
      level = next;
      filled = false;
      hints = [];
    } else if (node.type.name !== "paragraph" || node.content.size)
      filled = true;
    else if (node.attrs.hint) hints.push(pos);
  });
  close();
  return shown;
}

/**
 * A paragraph's hint (Markdown {{hint: words}}): grey words on its empty line,
 * gone with the first text in its section, whoever writes it. Typing on the
 * line replaces it. Asking for hintsAsText, a template's editor shows the line
 * itself, in grey, to be edited.
 */
export const sectionHints = Extension.create({
  name: "sectionHints",
  addGlobalAttributes: () => [
    {
      types: ["paragraph"],
      attributes: {
        hint: {
          default: null,
          keepOnSplit: false,
          parseHTML: (el: HTMLElement) => el.getAttribute("data-section-hint"),
          renderHTML: (a: Record<string, unknown>) =>
            a.hint ? { "data-section-hint": a.hint } : {},
        },
      },
    },
  ],
  addProseMirrorPlugins: () => [
    new Plugin({
      props: {
        decorations(state) {
          const shown = shownHints(state.doc);
          const caret = state.selection.$from;
          const out: Decoration[] = [];
          state.doc.forEach((node, pos) => {
            if (node.type.name !== "paragraph") return;
            const mark = (attrs: Record<string, string>) =>
              out.push(Decoration.node(pos, pos + node.nodeSize, attrs));
            if (node.content.size) {
              if (hintOf(node.textContent)) mark({ class: "md-hint-line" });
            } else if (shown.has(pos))
              mark({
                class: "md-section-hint",
                "data-hint": node.attrs.hint as string,
              });
            // The caret's own line stays, so typing goes on where it is.
            else if (
              node.attrs.hint &&
              !(caret.depth === 1 && caret.before() === pos)
            )
              mark({ class: "md-hint-gone" });
          });
          return DecorationSet.create(state.doc, out);
        },
      },
    }),
  ],
});
