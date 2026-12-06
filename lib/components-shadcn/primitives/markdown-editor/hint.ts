import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

// The empty top-level paragraph holding the caret carries a hint, which CSS
// shows (data-hint) while the editor has focus.
export function emptyLineHint(text: () => string) {
  return Extension.create({
    name: "emptyLineHint",
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          decorations(state) {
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
