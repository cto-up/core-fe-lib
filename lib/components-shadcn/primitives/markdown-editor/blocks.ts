import { reactive } from "vue";
import { Extension, type Editor } from "@tiptap/core";
import { NodeSelection, TextSelection } from "@tiptap/pm/state";
import type { Node as PMNode } from "@tiptap/pm/model";

// topBlockAt is the start of the top-level block holding pos, or null.
export function topBlockAt(
  editor: Editor,
  pos: number
): { from: number; size: number } | null {
  const $pos = editor.state.doc.resolve(
    Math.min(pos, editor.state.doc.content.size)
  );
  if ($pos.depth < 1) {
    const node = editor.state.doc.nodeAt(pos);
    return node ? { from: pos, size: node.nodeSize } : null;
  }
  const from = $pos.before(1);
  const node = editor.state.doc.nodeAt(from);
  return node ? { from, size: node.nodeSize } : null;
}

// moveBlock swaps the top-level block at pos with its neighbour (dir -1 up,
// +1 down), keeping the caret in it; false when it cannot move.
export function moveBlock(editor: Editor, pos: number, dir: -1 | 1): boolean {
  const block = topBlockAt(editor, pos);
  if (!block) return false;
  const { doc } = editor.state;
  const node = doc.nodeAt(block.from)!;
  const offset = pos - block.from;
  if (dir === -1) {
    if (block.from === 0) return false;
    const prev = doc.resolve(block.from).nodeBefore;
    if (!prev) return false;
    const to = block.from - prev.nodeSize;
    const tr = editor.state.tr
      .delete(block.from, block.from + block.size)
      .insert(to, node);
    tr.setSelection(TextSelection.near(tr.doc.resolve(to + offset)));
    editor.view.dispatch(tr.scrollIntoView());
    return true;
  }
  const end = block.from + block.size;
  const next = doc.nodeAt(end);
  if (!next) return false;
  const tr = editor.state.tr.delete(block.from, end);
  const to = block.from + next.nodeSize;
  tr.insert(to, node);
  tr.setSelection(TextSelection.near(tr.doc.resolve(to + offset)));
  editor.view.dispatch(tr.scrollIntoView());
  return true;
}

export const TURN_KINDS = [
  "text",
  "h2",
  "h3",
  "bullet",
  "numbered",
  "quote",
  "code",
] as const;
export type TurnKind = (typeof TURN_KINDS)[number];

const WRAPPERS = ["bulletList", "orderedList", "blockquote"];

// turnableKind says whether a top-level block can be turned into another
// (text, a heading, a list, a quote, code; not a table or an image) and, when
// it is one of TURN_KINDS, which.
export function turnableKind(node: PMNode): { kind: TurnKind | null } | null {
  if (!node.isTextblock && !WRAPPERS.includes(node.type.name)) return null;
  const level = node.attrs.level as number | undefined;
  const kind: Record<string, TurnKind | undefined> = {
    paragraph: "text",
    heading: level === 2 ? "h2" : level === 3 ? "h3" : undefined,
    bulletList: "bullet",
    orderedList: "numbered",
    blockquote: "quote",
    codeBlock: "code",
  };
  return { kind: kind[node.type.name] ?? null };
}

// turnInto turns the top-level block at from into kind, keeping its text.
export function turnInto(editor: Editor, from: number, kind: TurnKind) {
  const node = editor.state.doc.nodeAt(from);
  if (!node || !turnableKind(node)) return false;
  const chain = editor
    .chain()
    .focus()
    .command(({ tr }) => {
      tr.setSelection(
        TextSelection.between(
          tr.doc.resolve(from + 1),
          tr.doc.resolve(from + node.nodeSize - 1)
        )
      );
      return true;
    })
    .clearNodes();
  if (kind === "h2") chain.setHeading({ level: 2 });
  else if (kind === "h3") chain.setHeading({ level: 3 });
  else if (kind === "bullet") chain.toggleBulletList();
  else if (kind === "numbered") chain.toggleOrderedList();
  else if (kind === "quote") chain.toggleBlockquote();
  else if (kind === "code") chain.setCodeBlock();
  return chain.run();
}

// blockKeys: Alt+Shift+↑/↓ moves the block with the caret, the keyboard way
// to do what the grip does.
export const BlockKeys = Extension.create({
  name: "blockKeys",
  addKeyboardShortcuts() {
    return {
      "Alt-Shift-ArrowUp": () =>
        moveBlock(this.editor, this.editor.state.selection.from, -1),
      "Alt-Shift-ArrowDown": () =>
        moveBlock(this.editor, this.editor.state.selection.from, 1),
    };
  },
});

// useBlockHandle follows the pointer to the top-level block under it, for
// a + (insert below) and a grip (drag to move), as in lms LessonWysiwyg.
export function useBlockHandle() {
  const state = reactive({ visible: false, top: 0, from: 0 });
  let editor: Editor | null = null;

  function attach(ed: Editor) {
    editor = ed;
  }

  function track(e: MouseEvent, host: HTMLElement) {
    if (!editor) return;
    const root = editor.view.dom as HTMLElement;
    let el = e.target as HTMLElement | null;
    while (el && el.parentElement !== root) el = el.parentElement;
    if (!el) return;
    const pos = editor.view.posAtDOM(el, 0);
    const block = topBlockAt(editor, pos);
    if (!block) return;
    state.from = block.from;
    state.top =
      el.getBoundingClientRect().top - host.getBoundingClientRect().top;
    state.visible = true;
  }

  function insertBelow() {
    if (!editor) return;
    const node = editor.state.doc.nodeAt(state.from);
    if (!node) return;
    const at = state.from + node.nodeSize;
    editor
      .chain()
      .focus()
      .insertContentAt(at, { type: "paragraph" })
      .setTextSelection(at + 1)
      .insertContent("/")
      .run();
  }

  function dragStart(e: DragEvent) {
    if (!editor || !e.dataTransfer) return;
    const { view } = editor;
    const sel = NodeSelection.create(view.state.doc, state.from);
    view.dispatch(view.state.tr.setSelection(sel));
    const dom = view.nodeDOM(state.from) as HTMLElement | null;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", sel.node.textContent);
    if (dom) e.dataTransfer.setDragImage(dom, 0, 0);
    // ProseMirror moves the slice it is told is being dragged on drop.
    (view as unknown as { dragging: unknown }).dragging = {
      slice: sel.content(),
      move: true,
    };
  }

  return { state, attach, track, insertBelow, dragStart };
}
