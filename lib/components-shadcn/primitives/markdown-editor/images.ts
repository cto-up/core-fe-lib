import { computed, reactive, type Component } from "vue";
import { Extension, Node, type Editor } from "@tiptap/core";
import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import { VueNodeViewRenderer, VueRenderer } from "@tiptap/vue-3";
import ImageUpload from "./ImageUpload.vue";
import ImageView from "./ImageView.vue";

/** What a host gives the Markdown editor for its pages to hold images. */
export interface EditorImages {
  /** Stores the file and answers the address that goes into the Markdown. A
   * rejection's message is shown under the image. */
  upload(
    file: File,
    opts: { onProgress(share: number): void; signal: AbortSignal }
  ): Promise<string>;
  /** Whether the host stores the image at this address. */
  owns(url: string): boolean;
  /** Shows a stored image, given { url, alt }. */
  view: Component;
  /** Also offer the camera: for an app whose file picker has none. */
  camera?: boolean;
}

/** An image on its way to the host, shown where it will stand. */
export interface PendingImage {
  id: number;
  file: File;
  preview: string;
  /** 0..1 */
  progress: number;
  error: string;
}

/** The types every browser shows; a phone then offers its photos and camera,
 * and iOS converts a HEIC photo to JPEG. */
export const IMAGE_TYPES = "image/png,image/jpeg,image/webp,image/gif";

/** The image node: inline, as Markdown has it, so it can stand in a list or a
 * table. */
export function imageNode(images: EditorImages) {
  return Node.create({
    name: "image",
    group: "inline",
    inline: true,
    atom: true,
    addAttributes: () => ({ src: { default: "" }, alt: { default: "" } }),
    parseHTML: () => [
      {
        tag: "img[src]",
        getAttrs: (el) => images.owns(el.getAttribute("src") ?? "") && null,
      },
    ],
    renderHTML: ({ HTMLAttributes }) => ["img", HTMLAttributes],
    renderText: ({ node }) => String(node.attrs.alt),
    addOptions: () => ({ view: images.view }),
    addNodeView: () => VueNodeViewRenderer(ImageView),
  });
}

interface Spot {
  id: number;
  pos: number;
}
interface SpotChange {
  add?: Spot;
  drop?: number;
}

const key = new PluginKey<Spot[]>("imageUploads");

/** pastedImages are the image files of a paste or a drop. Text copied from a
 * document also carries a picture of itself: then the text wins. */
export function pastedImages(data: DataTransfer | null): File[] {
  const files = [...(data?.files ?? [])].filter((f) =>
    f.type.startsWith("image/")
  );
  const html = files.length ? (data?.getData("text/html") ?? "") : "";
  const text = new DOMParser().parseFromString(html, "text/html").body;
  return text.textContent?.trim() ? [] : files;
}

// useImageUploads keeps images being uploaded outside the document: each is a
// widget at a position that follows every edit, the others' included, and
// becomes an image node once stored. Nobody else ever sees half an image.
export function useImageUploads(images: () => EditorImages | undefined) {
  const uploads = reactive(new Map<number, PendingImage>());
  const aborts = new Map<number, AbortController>();
  let editor: Editor | null = null;
  let seq = 0;

  const busy = computed(() => [...uploads.values()].some((u) => !u.error));

  function change(c: SpotChange, tr = editor?.state.tr) {
    if (editor && tr) editor.view.dispatch(tr.setMeta(key, c));
  }

  function forget(id: number) {
    aborts.get(id)?.abort();
    aborts.delete(id);
    const up = uploads.get(id);
    if (up) URL.revokeObjectURL(up.preview);
    uploads.delete(id);
  }

  function remove(id: number) {
    forget(id);
    change({ drop: id });
  }

  function place(id: number, src: string) {
    const spot = editor && key.getState(editor.state)?.find((s) => s.id === id);
    if (!editor || !spot) return;
    const { tr, schema } = editor.state;
    const node = schema.nodes.image.create({ src, alt: "" });
    const $pos = tr.doc.resolve(spot.pos);
    const { parent } = $pos;
    if (
      parent.inlineContent &&
      parent.canReplaceWith($pos.index(), $pos.index(), node.type)
    )
      tr.insert(spot.pos, node);
    else
      tr.insert(
        parent.isTextblock ? $pos.after() : spot.pos,
        schema.nodes.paragraph.create(null, node)
      );
    change({ drop: id }, tr);
  }

  async function send(id: number) {
    const up = uploads.get(id);
    const host = images();
    if (!up || !host) return;
    up.error = "";
    up.progress = 0;
    const abort = new AbortController();
    aborts.set(id, abort);
    try {
      const src = await host.upload(up.file, {
        onProgress: (share) => (up.progress = share),
        signal: abort.signal,
      });
      if (abort.signal.aborted) return;
      place(id, src);
      forget(id);
    } catch (e) {
      if (!abort.signal.aborted)
        up.error = (e instanceof Error && e.message) || "failed";
    }
  }

  function add(files: File[], pos: number) {
    for (const file of files) {
      const id = ++seq;
      uploads.set(id, {
        id,
        file,
        preview: URL.createObjectURL(file),
        progress: 0,
        error: "",
      });
      change({ add: { id, pos } });
      void send(id);
    }
  }

  function widget({ id, pos }: Spot): Decoration {
    let shown: VueRenderer | undefined;
    return Decoration.widget(
      pos,
      () => {
        shown = new VueRenderer(ImageUpload, {
          editor: editor!,
          props: {
            image: uploads.get(id),
            onRetry: () => void send(id),
            onRemove: () => remove(id),
          },
        });
        return shown.element as HTMLElement;
      },
      {
        key: `image-upload-${id}`,
        side: -1,
        ignoreSelection: true,
        stopEvent: () => true,
        destroy: () => shown?.destroy(),
      }
    );
  }

  function follow(tr: Transaction, spots: Spot[]): Spot[] {
    const c = tr.getMeta(key) as SpotChange | undefined;
    if (!tr.docChanged && !c) return spots;
    const moved = spots
      .filter((s) => s.id !== c?.drop)
      .map((s) => ({
        ...s,
        // What is typed at the spot goes after it; of images added together,
        // a later one stays after the one just placed.
        pos: tr.mapping.map(s.pos, c?.drop && s.id > c.drop ? 1 : -1),
      }));
    return c?.add ? [...moved, c.add] : moved;
  }

  const extension = Extension.create({
    name: "imageUploads",
    addProseMirrorPlugins: () => [
      new Plugin<Spot[]>({
        key,
        state: { init: () => [], apply: follow },
        props: {
          decorations: (state) =>
            DecorationSet.create(
              state.doc,
              (key.getState(state) ?? [])
                .filter((s) => uploads.has(s.id))
                .map(widget)
            ),
          handlePaste(view, event) {
            const files = pastedImages(event.clipboardData);
            if (!files.length) return false;
            view.dispatch(view.state.tr.deleteSelection());
            add(files, view.state.selection.from);
            return true;
          },
          handleDrop(view, event, _slice, moved) {
            const files = moved ? [] : pastedImages(event.dataTransfer);
            const at = view.posAtCoords({
              left: event.clientX,
              top: event.clientY,
            });
            if (!files.length || !at) return false;
            add(files, at.pos);
            return true;
          },
        },
      }),
    ],
  });

  return {
    extension,
    busy,
    attach: (ed: Editor) => {
      editor = ed;
    },
    /** Files the writer picked, at the cursor. */
    pick(files: FileList | null) {
      if (editor && files) add([...files], editor.state.selection.from);
    },
    dispose: () => [...uploads.keys()].forEach(forget),
  };
}
