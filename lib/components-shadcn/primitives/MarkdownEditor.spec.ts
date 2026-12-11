// @vitest-environment happy-dom
import { mount } from "@vue/test-utils";
import { markRaw, nextTick } from "vue";
import { describe, expect, it, vi } from "vitest";
import type { Editor } from "@tiptap/vue-3";
import { createI18n } from "vue-i18n";
import { EditorView } from "@codemirror/view";
import { Transform, type Step } from "@tiptap/pm/transform";
import MarkdownEditor from "./MarkdownEditor.vue";
import { toMarkdown } from "../../markdown";
import editorMessages from "../i18n/en-US/editor";
import {
  matchSlash,
  slashQuery,
  type SlashItem,
} from "./markdown-editor/slash";
import { moveBlock, turnInto, turnableKind } from "./markdown-editor/blocks";
import type { EditorImages } from "./markdown-editor/images";

const FIXTURE = [
  "# Refunds",
  "Within **120 days**, *politely*, ~~quickly~~, [disputes](/kb/p/42) and `REF-1`.",
  "| Amount | Approver |\n| --- | --- |\n| Up to €500 | Support |",
  "1. Open the charge\n2. Choose **Refund**",
  "- one\n  - nested",
  "> Ask Finance.",
  "```sql\nSELECT 1;\n```",
  "---",
  "#### Fine print",
].join("\n\n");

const stubs = { Icon: true };
const i18n = () =>
  createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": { editor: editorMessages } },
  });
const editorOf = (w: ReturnType<typeof mount>) =>
  (w.vm as unknown as { editor: Editor }).editor;

describe("MarkdownEditor", () => {
  it("in Markdown mode loads Markdown into the real schema and emits it back unchanged", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: FIXTURE,
        format: "markdown",
        activeButtons: ["bold", "underline"],
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    editor.commands.insertContentAt(editor.state.doc.content.size, {
      type: "paragraph",
      content: [{ type: "text", text: "End." }],
    });
    await nextTick();
    const [markdown, doc] = (w.emitted("update:markdown")?.at(-1) ?? []) as [
      string,
      unknown,
    ];
    expect(markdown).toBe(`${FIXTURE}\n\nEnd.`);
    expect(doc).toMatchObject({ type: "doc" });
    expect(w.emitted("update")).toBeUndefined();
    expect(w.findAll("button")).toHaveLength(1);
    w.unmount();
  });

  it("without a format behaves as before: HTML in, HTML out, underline offered", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "<p>Hi</p>",
        activeButtons: ["bold", "underline"],
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    editorOf(w).commands.insertContent(" there");
    await nextTick();
    expect(w.emitted("update")?.at(-1)?.[0]).toMatch(/^<p>.*there.*<\/p>$/);
    expect(w.emitted("update:markdown")).toBeUndefined();
    expect(w.findAll("button")).toHaveLength(2);
    w.unmount();
  });

  it("reads a slash query only where a word starts, and filters by label, key or keyword", () => {
    expect(slashQuery("Text /hea")).toBe("hea");
    expect(slashQuery("/")).toBe("");
    expect(slashQuery("a/b")).toBeNull();
    const items = [
      { key: "h2", label: "Heading 2", keywords: ["title"] },
      { key: "tasks", label: "Task list" },
    ] as SlashItem[];
    expect(matchSlash(items, "tit").map((i) => i.key)).toEqual(["h2"]);
    expect(matchSlash(items, "").length).toBe(2);
  });

  it("opens a / menu with the built-in formats and the consumer's items, and runs the chosen one", async () => {
    const ran: { from: number; to: number }[] = [];
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Intro",
        format: "markdown",
        slash: true,
        slashItems: [
          {
            key: "tasks",
            label: "Task list",
            group: "Insert",
            run: (_e, r) => ran.push(r),
          },
        ],
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    editor.commands.focus("end");
    editor.commands.insertContent(" /head");
    await nextTick();
    const menu = () => document.body.querySelector('[data-test="slash-menu"]');
    expect(menu()?.textContent).toContain("Heading 2");
    expect(menu()?.textContent).not.toContain("Task list");
    editor.view.dom.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await nextTick();
    expect(editor.getJSON().content?.[0]).toMatchObject({
      type: "heading",
      attrs: { level: 2 },
    });
    expect(editor.getText().trim()).toBe("Intro");

    editor.commands.focus("end");
    editor.commands.insertContent(" /task");
    await nextTick();
    (
      document.body.querySelector(
        '[data-test="slash-item-tasks"]'
      ) as HTMLElement
    ).dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    expect(ran).toHaveLength(1);
    expect(editor.state.doc.textBetween(ran[0].from, ran[0].to)).toBe("/task");
    w.unmount();
  });

  it("renders its controls into controlsTo, as labelled icons", async () => {
    const bar = document.createElement("div");
    bar.id = "md-bar";
    document.body.appendChild(bar);
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Text.",
        format: "markdown",
        rawToggle: true,
        controlsTo: "#md-bar",
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    await nextTick();
    const markdown = bar.querySelector('[data-test="md-mode-markdown"]');
    expect(markdown?.getAttribute("aria-label")).toBe("Markdown");
    expect(markdown?.textContent?.trim()).toBe("");
    expect(w.find('[data-test="md-controls"]').exists()).toBe(false);
    (markdown as HTMLButtonElement).click();
    await nextTick();
    expect(w.find('[data-test="markdown-source"]').exists()).toBe(true);
    w.unmount();
    bar.remove();
  });

  it("edits the raw Markdown as one change and shows it back in Visual", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Old **text**, see [Refunds](/kb/p/42).",
        format: "markdown",
        rawToggle: true,
        linkMarker: (href: string) =>
          href.startsWith("/kb/p/") ? "page" : null,
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    await w.get('[data-test="md-mode-markdown"]').trigger("click");
    await nextTick();
    const cm = EditorView.findFromDOM(
      w.get('[data-test="markdown-source"] .cm-editor').element as HTMLElement
    )!;
    expect(cm.state.doc.toString()).toBe(
      "Old **text**, see [Refunds](/kb/p/42)."
    );
    const content = w.get(".cm-content").text();
    expect(content).toContain("[Refunds]");
    expect(content).not.toContain("/kb/p/42");
    expect(
      w.findAll('[data-test="markdown-link-marker"]').map((m) => m.text())
    ).toEqual(["page"]);

    cm.dispatch({
      changes: { from: 0, to: cm.state.doc.length, insert: "## New\n\nBody." },
    });
    await w.get('[data-test="md-mode-visual"]').trigger("click");
    const editor = editorOf(w);
    expect(editor.getJSON().content?.[0]).toMatchObject({
      type: "heading",
      attrs: { level: 2 },
    });
    expect((w.emitted("update:markdown")?.at(-1) as [string])[0]).toBe(
      "## New\n\nBody."
    );
    expect(w.find('[data-test="markdown-source"]').exists()).toBe(false);
    w.unmount();
  });

  it("offers table edits in / only inside a table, and lists tips with the consumer's", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Intro",
        format: "markdown",
        slash: true,
        rawToggle: true,
        tips: [{ keys: "[[", label: "Link a page" }],
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const menu = () => document.body.querySelector('[data-test="slash-menu"]');
    editor.commands.focus("end");
    editor.commands.insertContent(" /table");
    await nextTick();
    expect(menu()?.textContent).toContain("Table");
    expect(menu()?.textContent).not.toContain("Add a row below");
    editor.view.dom.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await nextTick();
    expect(editor.isActive("table")).toBe(true);
    editor.commands.insertContent("/row");
    await nextTick();
    expect(menu()?.textContent).toContain("Add a row below");

    await w.get('[data-test="md-help"]').trigger("click");
    const help = w.get('[data-test="md-help-panel"]').text();
    expect(help).toContain("Insert a heading, list, table, link");
    expect(help).toContain("Link a page");
    w.unmount();
  });

  it("renders a code block of a registered language through its view and keeps the others as code", async () => {
    const Card = {
      props: ["code", "update", "remove"],
      template: `<div data-test="card">{{ code }}<button data-test="edit" @click="update('board: mine')" /></div>`,
    };
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "```tasks\nstatus: TODO\n```\n\n```sql\nSELECT 1;\n```",
        format: "markdown",
        codeBlockViews: { tasks: Card },
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    await nextTick();
    expect(w.get('[data-test="card"]').text()).toBe("status: TODO");
    expect(w.find("pre code").text()).toContain("SELECT 1;");
    await w.get('[data-test="edit"]').trigger("click");
    await nextTick();
    expect((w.emitted("update:markdown")?.at(-1) as [string])[0]).toBe(
      "```tasks\nboard: mine\n```\n\n```sql\nSELECT 1;\n```"
    );
    w.unmount();
  });

  it("turns a block into another kind, keeping its text, but not a table", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent:
          "## Profile\n\n- one\n- two\n\nPlain\n\n| A |\n| --- |\n| 1 |",
        format: "markdown",
        blockHandles: true,
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const md = () => toMarkdown(editor.getJSON()).trim();
    const at = (i: number) => {
      let pos = 0;
      editor.state.doc.forEach((_n, offset, index) => {
        if (index === i) pos = offset;
      });
      return pos;
    };
    expect(turnableKind(editor.state.doc.child(0))).toEqual({ kind: "h2" });
    expect(turnableKind(editor.state.doc.child(3))).toBeNull();
    turnInto(editor, at(0), "text");
    expect(md().startsWith("Profile\n")).toBe(true);
    turnInto(editor, at(1), "text");
    expect(md()).toContain("Profile\n\none\n\ntwo\n\nPlain");
    turnInto(editor, at(0), "h3");
    turnInto(editor, at(1), "bullet");
    expect(md()).toContain("### Profile\n\n- one");
    w.unmount();
  });

  it("offers Text first in the / menu, which turns a heading back into a paragraph", async () => {
    const w = mount(MarkdownEditor, {
      props: { initialContent: "## Profile", format: "markdown", slash: true },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    editor.commands.focus("end");
    editor.commands.insertContent(" /");
    await nextTick();
    const first = document.body.querySelector(
      '[data-test^="slash-item-"]'
    ) as HTMLElement;
    expect(first.dataset.test).toBe("slash-item-text");
    first.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    await nextTick();
    expect(toMarkdown(editor.getJSON()).trim()).toBe("Profile");
    w.unmount();
  });

  it("moves a top-level block up and down, keeping the caret in it", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "One\n\nTwo\n\nThree",
        format: "markdown",
        blockHandles: true,
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const twoAt = 6;
    expect(moveBlock(editor, twoAt, -1)).toBe(true);
    expect(editor.getText({ blockSeparator: "|" })).toBe("Two|One|Three");
    expect(editor.state.selection.$from.parent.textContent).toBe("Two");
    expect(moveBlock(editor, editor.state.selection.from, -1)).toBe(false);
    expect(moveBlock(editor, editor.state.selection.from, 1)).toBe(true);
    expect(moveBlock(editor, editor.state.selection.from, 1)).toBe(true);
    expect(editor.getText({ blockSeparator: "|" })).toBe("One|Three|Two");
    w.unmount();
  });

  // happy-dom does not move focus into a contenteditable: tell ProseMirror.
  const focusIn = (editor: ReturnType<typeof editorOf>) =>
    editor.view.dom.dispatchEvent(new FocusEvent("focus"));

  it("in document mode has no frame and no toolbar outside a table", async () => {
    const w = mount(MarkdownEditor, {
      props: { initialContent: "x", format: "markdown", variant: "document" },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    expect(w.classes()).not.toContain("border");
    expect(w.find('[data-test="md-toolbar"]').exists()).toBe(false);
    w.unmount();
  });

  it("in document mode offers inline marks over selected text, and the host's end slot", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Refund within 30 days",
        format: "markdown",
        variant: "document",
      },
      slots: {
        "toolbar-end": '<button data-test="host-end">Link to page</button>',
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const menu = () =>
      document.body.querySelector('[data-test="md-selection-menu"]');
    editor.commands.focus("end");
    focusIn(editor);
    await nextTick();
    expect(menu()).toBeNull();
    editor.commands.setTextSelection({ from: 8, to: 22 });
    await nextTick();
    expect(menu()).not.toBeNull();
    expect(menu()!.querySelector('[data-test="host-end"]')).not.toBeNull();
    (menu()!.querySelector('[data-test="md-sel-bold"]') as HTMLElement).click();
    await nextTick();
    expect((w.emitted("update:markdown")?.at(-1) as [string])[0].trim()).toBe(
      "Refund **within 30 days**"
    );
    editor.commands.setTextSelection(3);
    await nextTick();
    expect(menu()).toBeNull();
    w.unmount();
  });

  it("links selected text from the menu", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "See docs",
        format: "markdown",
        variant: "document",
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    editor.commands.focus();
    focusIn(editor);
    editor.commands.setTextSelection({ from: 5, to: 9 });
    await nextTick();
    const q = (sel: string) => document.body.querySelector(sel) as HTMLElement;
    q('[data-test="md-sel-link"]').click();
    await nextTick();
    const input = q('[data-test="md-link-input"]') as HTMLInputElement;
    input.value = "https://example.com";
    input.dispatchEvent(new Event("input"));
    input.closest("form")!.dispatchEvent(new Event("submit"));
    await nextTick();
    expect((w.emitted("update:markdown")?.at(-1) as [string])[0].trim()).toBe(
      "See [docs](https://example.com)"
    );
    w.unmount();
  });

  it("in document mode hints at / on the empty line holding the caret", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "One\n\n",
        format: "markdown",
        variant: "document",
        slash: true,
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    editor.chain().focus("end").insertContent({ type: "paragraph" }).run();
    await nextTick();
    const hint = w.element.querySelector(".md-hint");
    expect(hint?.getAttribute("data-hint")).toBe("Type / for commands");
    editor.commands.insertContent("x");
    await nextTick();
    expect(w.element.querySelector(".md-hint")).toBeNull();
    w.unmount();
  });
  it("an empty document shows the slash hint before it is focused (office#688)", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "One\n\n",
        format: "markdown",
        variant: "document",
        slash: true,
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    // Emptied, with the selection not in the line (as a page loads with it).
    editorOf(w).chain().clearContent().selectAll().run();
    await nextTick();
    const hint = w.element.querySelector(".ProseMirror > .md-hint");
    expect(hint?.getAttribute("data-hint")).toBe("Type / for commands");
    w.unmount();
  });

  it("in document mode shows a keyboard bar while editing whose / opens the block menu", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Intro",
        format: "markdown",
        variant: "document",
        slash: true,
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const bar = () =>
      document.body.querySelector('[data-test="md-keyboard-bar"]');
    expect(bar()).toBeNull();
    editor.commands.focus("end");
    focusIn(editor);
    await nextTick();
    expect(bar()).not.toBeNull();
    expect(bar()!.querySelector('[data-test="md-kb-image"]')).toBeNull();
    (bar()!.querySelector('[data-test="md-kb-slash"]') as HTMLElement).click();
    await nextTick();
    expect(editor.getText()).toBe("Intro /");
    expect(
      document.body.querySelector('[data-test="slash-menu"]')
    ).not.toBeNull();
    w.unmount();
  });

  it("highlights nothing on a bare /, lands on the first item with ↓ and keeps the highlight in view", async () => {
    const scrolled = vi.fn();
    Element.prototype.scrollIntoView = scrolled;
    const w = mount(MarkdownEditor, {
      props: { initialContent: "Intro", format: "markdown", slash: true },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const selected = () =>
      document.body
        .querySelector('[data-test="slash-menu"] [aria-selected="true"]')
        ?.getAttribute("data-test") ?? null;
    const key = (k: string) =>
      editor.view.dom.dispatchEvent(
        new KeyboardEvent("keydown", { key: k, bubbles: true })
      );
    editor.commands.focus("end");
    editor.commands.insertContent(" /");
    await nextTick();
    expect(selected()).toBeNull();
    key("ArrowDown");
    await nextTick();
    expect(selected()).toBe("slash-item-text");
    key("ArrowDown");
    key("ArrowDown");
    await nextTick();
    await nextTick();
    expect(scrolled).toHaveBeenCalledWith({ block: "nearest" });
    editor.commands.insertContent("head");
    await nextTick();
    expect(selected()).toBe("slash-item-h2");
    w.unmount();
  });

  it("keeps a / menu dismissed with Esc closed through other changes until the caret leaves it", async () => {
    const w = mount(MarkdownEditor, {
      props: { initialContent: "Intro", format: "markdown", slash: true },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    const menu = () => document.body.querySelector('[data-test="slash-menu"]');
    editor.commands.focus("end");
    editor.commands.insertContent(" /");
    await nextTick();
    expect(menu()).not.toBeNull();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await nextTick();
    expect(menu()).toBeNull();
    editor.view.dispatch(editor.state.tr.setMeta("remote", true));
    await nextTick();
    expect(menu()).toBeNull();
    editor.commands.insertContent(" /");
    await nextTick();
    expect(menu()).not.toBeNull();
    w.unmount();
  });

  it("shows a Table bar only while the caret is in a table", async () => {
    const w = mount(MarkdownEditor, {
      props: {
        initialContent: "Intro\n\n| A | B |\n| --- | --- |\n| 1 | 2 |",
        format: "markdown",
        variant: "document",
      },
      global: { stubs, plugins: [i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    const editor = editorOf(w);
    editor.commands.focus("start");
    await nextTick();
    expect(w.find('[data-test="md-table-menu"]').exists()).toBe(false);
    let inCell = 0;
    editor.state.doc.descendants((n, pos) => {
      if (n.isText && n.text === "2") inCell = pos;
    });
    editor.chain().focus().setTextSelection(inCell).run();
    await nextTick();
    expect(editor.isActive("table")).toBe(true);
    await vi.waitFor(() =>
      expect(w.find('[data-test="md-table-menu"]').exists()).toBe(true)
    );
    // The Table menu lists each action in words, Delete the table last.
    const choose = async (name: string) => {
      const trigger = w.get('[data-test="md-table-menu"]');
      await trigger.trigger("pointerdown", { button: 0, ctrlKey: false });
      await trigger.trigger("keydown", { key: "Enter" });
      let item: HTMLElement | null = null;
      await vi.waitFor(() => {
        item = document.querySelector(`[data-test="md-table-${name}"]`);
        expect(item).not.toBeNull();
      });
      return item as unknown as HTMLElement;
    };
    const first = await choose("add-column");
    // The menu sits in a portal, so focus has left the editor: the Table bar
    // stays while it is open, or the menu loses its anchor.
    expect(w.find('[data-test="md-toolbar"]').exists()).toBe(true);
    const labels = [
      ...document.querySelectorAll('[data-test^="md-table-"][role="menuitem"]'),
    ].map((e) => e.textContent?.trim());
    expect(labels).toEqual([
      "Add a row below",
      "Add a column to the right",
      "Delete this row",
      "Delete this column",
      "Delete the table",
    ]);
    first.click();
    await nextTick();
    (await choose("add-row")).click();
    await nextTick();
    const table = editor.getJSON().content?.[1];
    expect(table?.content).toHaveLength(3);
    expect(table?.content?.[0].content).toHaveLength(3);
    w.unmount();
  });

  describe("images", () => {
    const Picture = {
      props: ["url", "alt"],
      template: `<i data-test="picture">{{ url }}|{{ alt }}</i>`,
    };
    const open = async (
      initialContent: string,
      images?: Partial<EditorImages>
    ) => {
      const w = mount(MarkdownEditor, {
        props: {
          initialContent,
          format: "markdown",
          ...(images
            ? {
                images: {
                  upload: vi.fn(),
                  owns: (url: string) => url.startsWith("/img/"),
                  view: markRaw(Picture),
                  ...images,
                },
              }
            : {}),
        },
        global: { stubs, plugins: [i18n()] },
        attachTo: document.body,
      });
      await nextTick();
      await nextTick();
      return w;
    };
    const saved = (w: ReturnType<typeof mount>) =>
      (w.emitted("update:markdown")?.at(-1) as [string])[0];
    const pick = async (w: ReturnType<typeof mount>) => {
      const input = w.get('[data-test="md-image-input"]');
      Object.defineProperty(input.element, "files", {
        value: [new File(["x"], "shot.png", { type: "image/png" })],
        configurable: true,
      });
      await input.trigger("change");
    };

    it("without a host that stores them has none, as before", async () => {
      const w = await open("![Form](/img/1)");
      expect(editorOf(w).schema.nodes.image).toBeUndefined();
      expect(editorOf(w).getText()).toBe("Form");
      expect(w.find('[data-test="md-image-pick"]').exists()).toBe(false);
      w.unmount();
    });

    it("shows a stored one through the host's view and writes its description into the Markdown", async () => {
      const w = await open("![Form](/img/1)", {});
      expect(w.get('[data-test="picture"]').text()).toBe("/img/1|Form");
      await w.get('[data-test="md-image-alt"]').setValue("The [new] form");
      expect(saved(w)).toBe("![The \\[new\\] form](/img/1)");
      expect(w.get('[data-test="picture"]').text()).toBe(
        "/img/1|The [new] form"
      );
      w.unmount();
    });

    it("stays deleted when someone describes it at the same time", async () => {
      const w = await open("A ![](/img/1)", {});
      const editor = editorOf(w);
      const { doc } = editor.state;
      const steps: Step[] = [];
      editor.on("transaction", (e) => steps.push(...e.transaction.steps));
      await w.get('[data-test="md-image-alt"]').setValue("Form");
      expect(steps).toHaveLength(1);
      // The description, rebased by collaboration on the other's deletion.
      const gone = new Transform(doc).delete(3, 4);
      const late = steps[0].map(gone.mapping);
      const merged = late ? late.apply(gone.doc).doc! : gone.doc;
      expect(merged.textContent).toBe("A ");
      expect(toMarkdown(merged.toJSON())).not.toContain("/img/1");
      w.unmount();
    });

    it("never reads one on another site from pasted HTML", async () => {
      const w = await open("", {});
      editorOf(w).commands.insertContent(
        '<p>a<img src="https://t.example/1.png"><img src="/img/2" alt="b"></p>'
      );
      expect(saved(w)).toBe("a![b](/img/2)");
      w.unmount();
    });

    it("keeps a failed upload out of the document, where it was, until tried again", async () => {
      const upload = vi
        .fn()
        .mockRejectedValueOnce(new Error("Larger than 25 MB"))
        .mockResolvedValueOnce("/img/3");
      const w = await open("Intro", { upload });
      const editor = editorOf(w);
      editor.commands.setTextSelection(3);
      await pick(w);
      await vi.waitFor(() =>
        expect(w.get('[role="alert"]').text()).toContain("Larger than 25 MB")
      );
      expect(w.emitted("uploading")).toEqual([[true], [false]]);
      expect(w.emitted("update:markdown")).toBeUndefined();

      editor.commands.insertContentAt(1, "An ");
      await w.get('[data-test="md-image-retry"]').trigger("click");
      await vi.waitFor(() => expect(saved(w)).toBe("An In![](/img/3)tro"));
      expect(w.find('[data-test="md-image-upload"]').exists()).toBe(false);
      w.unmount();
    });

    it("puts one added in a code block after it, and drops one removed while uploading", async () => {
      const signals: AbortSignal[] = [];
      let store: (url: string) => void = () => {};
      const w = await open("```sql\nSELECT 1;\n```", {
        upload: (_file, { signal }) => {
          signals.push(signal);
          return new Promise((resolve) => (store = resolve));
        },
      });
      editorOf(w).commands.setTextSelection(3);
      await pick(w);
      await w.get('[data-test="md-image-cancel"]').trigger("click");
      expect(signals[0].aborted).toBe(true);
      store("/img/4");
      await nextTick();
      expect(w.find('[data-test="md-image-upload"]').exists()).toBe(false);

      await pick(w);
      store("/img/5");
      await vi.waitFor(() =>
        expect(saved(w)).toBe("```sql\nSELECT 1;\n```\n\n![](/img/5)")
      );
      w.unmount();
    });
  });
});
