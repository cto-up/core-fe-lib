import { Extension, getMarkRange, type Editor } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { EditorState } from "@tiptap/pm/state";

// What a link opens, as the host knows it: a link the reader cannot open is
// locked; open follows it (in the app, a new tab…).
export interface LinkTarget {
  locked?: boolean;
  open?: () => void;
}
export type ResolveLink = (href: string) => LinkTarget | null | undefined;

const WEB = /^https?:\/\//i;

// The host's answer first; otherwise a web address opens in a new tab and
// anything else has nothing to open.
export function linkTarget(href: string, resolve?: ResolveLink): LinkTarget {
  const host = resolve?.(href);
  if (host) return host;
  return WEB.test(href)
    ? { open: () => void window.open(href, "_blank", "noopener") }
    : {};
}

// The link the caret sits in: its address and its words.
export function linkAtCaret(
  state: EditorState
): { href: string; text: string } | null {
  const type = state.schema.marks.link;
  const { $from } = state.selection;
  if (!type) return null;
  const range = getMarkRange($from, type);
  if (!range) return null;
  const mark = state.doc.nodeAt(range.from)?.marks.find((m) => m.type === type);
  if (!mark) return null;
  return {
    href: String(mark.attrs.href ?? ""),
    text: state.doc.textBetween(range.from, range.to),
  };
}

const key = new PluginKey("linkOpening");

// Cmd/Ctrl-click and Alt+Enter follow a link; a plain click keeps placing
// the caret, so link words stay editable.
export function linkOpening(resolve: () => ResolveLink | undefined) {
  const follow = (href: string) => {
    linkTarget(href, resolve()).open?.();
    return true;
  };
  return Extension.create({
    name: "linkOpening",
    addKeyboardShortcuts() {
      return {
        "Alt-Enter": ({ editor }: { editor: Editor }) => {
          const link = linkAtCaret(editor.state);
          return link ? follow(link.href) : false;
        },
      };
    },
    addProseMirrorPlugins: () => [
      new Plugin({
        key,
        props: {
          handleClick(view, pos, event) {
            if (!(event.metaKey || event.ctrlKey)) return false;
            const marks = [
              ...(view.state.doc.nodeAt(pos)?.marks ?? []),
              ...view.state.doc.resolve(pos).marks(),
            ];
            const link = marks.find((m) => m.type.name === "link");
            return link ? follow(String(link.attrs.href ?? "")) : false;
          },
        },
      }),
    ],
  });
}
