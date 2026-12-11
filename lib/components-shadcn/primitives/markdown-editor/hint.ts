import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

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
              !first.content.size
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
              node.content.size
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
