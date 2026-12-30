<template>
  <div
    ref="root"
    :class="[
      document
        ? 'md-doc group/md relative'
        : 'border rounded-md overflow-hidden',
      { 'md-modkey': modKey },
    ]"
  >
    <Teleport
      v-if="(rawToggle && markdown) || tips.length"
      :to="controlsTo || 'body'"
      :disabled="!controlsTo"
      defer
    >
      <div
        class="relative flex items-center justify-end gap-1"
        :class="controlsTo ? '' : 'mb-2'"
        data-test="md-controls"
      >
        <button
          type="button"
          class="rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          :class="controlsTo ? 'grid h-10 w-10 place-items-center' : 'p-1'"
          :aria-label="t('editor.tips.title')"
          :aria-expanded="helpOpen"
          :title="t('editor.tips.title')"
          data-test="md-help"
          @mousedown.prevent
          @click="helpOpen = !helpOpen"
        >
          <CircleHelp class="h-4 w-4" />
        </button>
        <div
          v-if="helpOpen"
          class="absolute right-0 top-full z-20 mt-1 w-80 max-w-[calc(100vw-2rem)] rounded-lg border bg-popover p-3 text-sm shadow-ambient"
          role="dialog"
          :aria-label="t('editor.tips.title')"
          data-test="md-help-panel"
          @keydown.esc="helpOpen = false"
        >
          <p class="mb-2 font-semibold">{{ t("editor.tips.title") }}</p>
          <dl class="space-y-1.5">
            <div v-for="tip in allTips" :key="tip.keys" class="flex gap-3">
              <dt class="w-28 shrink-0 font-mono text-xs text-muted-foreground">
                {{ tip.keys }}
              </dt>
              <dd>
                <a
                  v-if="tip.href"
                  :href="tip.href"
                  target="_blank"
                  rel="noopener"
                  class="text-primary underline"
                  >{{ tip.label }}</a
                >
                <template v-else>{{ tip.label }}</template>
              </dd>
            </div>
          </dl>
        </div>
        <div
          v-if="rawToggle && markdown"
          role="group"
          :aria-label="t('editor.view')"
          class="inline-flex rounded-md bg-muted p-0.5 text-xs"
        >
          <button
            type="button"
            class="rounded"
            :class="[
              controlsTo ? 'grid h-8 w-9 place-items-center' : 'px-2 py-1',
              !raw ? 'bg-background shadow-sm' : 'text-muted-foreground',
            ]"
            :aria-pressed="!raw"
            :aria-label="controlsTo ? t('editor.visual') : undefined"
            :title="controlsTo ? t('editor.visual') : undefined"
            data-test="md-mode-visual"
            @mousedown.prevent
            @click="setRaw(false)"
          >
            <PenLine v-if="controlsTo" class="h-4 w-4" aria-hidden="true" />
            <template v-else>{{ t("editor.visual") }}</template>
          </button>
          <button
            type="button"
            class="rounded"
            :class="[
              controlsTo ? 'grid h-8 w-9 place-items-center' : 'px-2 py-1',
              raw ? 'bg-background shadow-sm' : 'text-muted-foreground',
            ]"
            :aria-pressed="raw"
            :aria-label="controlsTo ? t('editor.markdown') : undefined"
            :title="controlsTo ? t('editor.markdown') : undefined"
            data-test="md-mode-markdown"
            @mousedown.prevent
            @click="setRaw(true)"
          >
            <Code v-if="controlsTo" class="h-4 w-4" aria-hidden="true" />
            <template v-else>{{ t("editor.markdown") }}</template>
          </button>
        </div>
      </div>
    </Teleport>
    <div
      v-if="!document"
      v-show="!raw"
      class="flex flex-wrap gap-1 p-2 border-b bg-muted/50"
      data-test="md-toolbar"
    >
      <Button
        v-for="action in activeToolbarActions"
        :key="action.name"
        size="sm"
        :variant="action.isActive() ? 'default' : 'ghost'"
        class="h-8 w-8 p-0"
        :aria-label="action.label ?? action.name"
        @mousedown.prevent
        @click="action.handler"
      >
        <Icon v-if="action.icon" :name="action.icon" class="h-4 w-4" />
        <span v-else class="text-xs font-semibold">{{ action.label }}</span>
      </Button>
      <template v-if="markdown && editor?.isActive('table')">
        <span class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <DropdownMenu v-model:open="tableMenuOpen" :modal="false">
          <DropdownMenuTrigger as-child>
            <Button
              size="sm"
              variant="ghost"
              class="h-7 gap-1 px-2 text-xs"
              data-test="md-table-menu"
              @mousedown.prevent
            >
              <TableIcon class="h-4 w-4" />
              {{ t("editor.table.label") }}
              <ChevronDown class="h-3 w-3 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            @close-auto-focus.prevent="refocus"
          >
            <template v-for="action in boxedTableActions" :key="action.name">
              <DropdownMenuSeparator v-if="action.danger" />
              <DropdownMenuItem
                :class="
                  action.danger
                    ? 'text-destructive focus:bg-destructive/10 focus:text-destructive'
                    : ''
                "
                :data-test="`md-table-${action.name}`"
                @select="action.run()"
              >
                <component :is="action.icon" class="mr-2 h-4 w-4" />
                {{ action.label }}
              </DropdownMenuItem>
            </template>
          </DropdownMenuContent>
        </DropdownMenu>
      </template>
      <Button
        v-if="markdown && images"
        size="sm"
        variant="ghost"
        class="h-8 w-8 p-0"
        :aria-label="t('editor.image.insert')"
        :title="t('editor.image.insert')"
        data-test="md-image-pick"
        @mousedown.prevent
        @click="imageInput?.click()"
      >
        <ImageIcon class="h-4 w-4" />
      </Button>
      <slot name="toolbar-end" :editor="editor" />
    </div>
    <template v-if="markdown && images">
      <input
        ref="imageInput"
        type="file"
        multiple
        :accept="IMAGE_TYPES"
        class="hidden"
        data-test="md-image-input"
        @change="pickImages"
      />
      <input
        ref="cameraInput"
        type="file"
        accept="image/*"
        capture="environment"
        class="hidden"
        @change="pickImages"
      />
    </template>

    <p
      v-if="pasteRefused"
      class="mb-2 flex items-center gap-2 rounded-md border bg-popover px-3 py-2 text-sm"
      role="alert"
      data-test="md-paste-refused"
    >
      <span class="flex-1">{{ pasteRefused }}</span>
      <Button size="sm" variant="ghost" @click="pasteRefused = ''">
        {{ t("editor.table.close") }}
      </Button>
    </p>
    <RawMarkdownView
      v-if="raw"
      v-model="rawText"
      :link-marker="linkMarker"
      @focus="rawFocused = true"
      @blur="rawFocused = false"
    />
    <div
      v-show="!raw"
      ref="surface"
      class="relative"
      :class="blockHandles ? 'md:pl-12' : ''"
      @mousemove="(e) => surface && handle.track(e, surface)"
      @mouseleave="handle.state.visible = false"
    >
      <div
        v-if="blockHandles && (handle.state.visible || turnOpen)"
        class="absolute left-0 z-10 hidden items-center text-muted-foreground md:flex"
        :style="{ top: `${handle.state.top}px` }"
      >
        <button
          type="button"
          class="rounded p-0.5 hover:bg-muted hover:text-foreground"
          :aria-label="t('editor.addBlock')"
          :title="t('editor.addBlock')"
          data-test="md-block-add"
          @mousedown.prevent="handle.insertBelow()"
        >
          <Plus class="h-4 w-4" />
        </button>
        <button
          type="button"
          draggable="true"
          class="cursor-grab rounded p-0.5 hover:bg-muted hover:text-foreground"
          :aria-label="t('editor.dragBlock')"
          :title="t('editor.dragBlock')"
          aria-haspopup="menu"
          :aria-expanded="turnOpen"
          data-test="md-block-grip"
          @dragstart="handle.dragStart"
          @click="openTurnInto"
        >
          <GripVertical class="h-4 w-4" />
        </button>
        <DropdownMenu v-model:open="turnOpen" :modal="false">
          <DropdownMenuTrigger as-child>
            <span
              class="pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            data-test="md-turn-menu"
            @close-auto-focus.prevent="refocus"
          >
            <DropdownMenuLabel class="text-xs text-muted-foreground">
              {{ t("editor.turnInto") }}
            </DropdownMenuLabel>
            <DropdownMenuItem
              v-for="item in turnItems"
              :key="item.key"
              :data-test="`md-turn-${item.key}`"
              @select="editor && turnInto(editor, turnFrom, item.key)"
            >
              <component :is="item.icon" class="mr-2 h-4 w-4" />
              {{ item.label }}
              <Check
                v-if="item.key === turnCurrent"
                class="ml-auto h-4 w-4"
                aria-hidden="true"
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <EditorContent
        :editor="editor ?? undefined"
        :class="
          document
            ? 'md-document prose max-w-none min-h-[12rem]'
            : 'prose prose-sm max-w-none p-4 min-h-[200px]'
        "
      />
    </div>
    <SlashMenu
      v-if="slash"
      :state="slashMenu.state"
      @choose="slashMenu.choose"
    />
    <template v-if="document && markdown && editor">
      <SelectionMenu :editor="editor" :resolve-link="resolveLink">
        <slot name="toolbar-end" :editor="editor" />
      </SelectionMenu>
      <KeyboardBar
        :editor="editor"
        :images="!!images"
        :resolve-link="resolveLink"
        @pick-image="imageInput?.click()"
        @table="tools?.openSheet()"
      />
      <TableTools
        v-if="root && !raw"
        ref="tools"
        :editor="editor"
        :root="root"
        :actions="tableActions"
        :starters="tableStarters"
      />
    </template>
  </div>
</template>

<script lang="ts" setup>
import {
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  computed,
  nextTick,
  watch,
  type Component,
  type PropType,
  type Ref,
} from "vue";
import { useI18n } from "vue-i18n";
import {
  Camera,
  Check,
  CircleHelp,
  Code2,
  Heading,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  MessageSquareText,
  Pilcrow,
  Quote,
  Code,
  PenLine,
  BetweenHorizontalEnd,
  BetweenVerticalEnd,
  ChevronDown,
  Columns3,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Rows3,
  Sparkles,
  Table as TableIcon,
  Trash2,
} from "lucide-vue-next";
import { CodeBlock, type CodeBlockOptions } from "@tiptap/extension-code-block";
import type { AnyExtension, JSONContent } from "@tiptap/core";
import { Editor, EditorContent, VueNodeViewRenderer } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { fromMarkdown, toMarkdown } from "../../markdown";
import CodeBlockView from "./markdown-editor/CodeBlockView.vue";
import RawMarkdownView from "./markdown-editor/RawMarkdownView.vue";
import SlashMenu from "./markdown-editor/SlashMenu.vue";
import { linkOpening, type ResolveLink } from "./markdown-editor/links";
import SelectionMenu from "./markdown-editor/SelectionMenu.vue";
import KeyboardBar from "./markdown-editor/KeyboardBar.vue";
import TableTools from "./markdown-editor/TableTools.vue";
import type { TableAction, TableStarter } from "./markdown-editor/table-items";
import { cellPos } from "./markdown-editor/table-edit";
import {
  FormulaTableCell,
  FormulaTableHeader,
  formulaExtension,
  formulaNode,
  type FormulaHooks,
} from "./markdown-editor/formula";
import { pasteTables, type PasteHooks } from "./markdown-editor/paste-table";
import { emptyLineHint, sectionHints } from "./markdown-editor/hint";
import {
  templateExtensions,
  toggleSectionAi,
  type TemplateVariable,
} from "./markdown-editor/template";
import {
  BlockKeys,
  TURN_KINDS,
  turnableKind,
  turnInto,
  useBlockHandle,
  type TurnKind,
} from "./markdown-editor/blocks";
import {
  IMAGE_TYPES,
  imageNode,
  useImageUploads,
  type EditorImages,
} from "./markdown-editor/images";
import {
  formatSlashItems,
  tableSlashItems,
  useSlashMenu,
  type SlashItem,
} from "./markdown-editor/slash";

const props = defineProps({
  initialContent: {
    type: String,
    required: true,
    default: "<em>editable text</em>",
  },
  activeButtons: {
    type: Array as () => string[],
    default: () => ["bold", "italic"],
  },
  // "markdown": initialContent is Markdown, the editor offers only what
  // Markdown can carry, and it emits update:markdown. "html" is unchanged.
  format: {
    type: String as PropType<"html" | "markdown">,
    default: "html",
  },
  // Markdown mode: start from this editor document instead of parsing
  // initialContent, so editors edited together share one starting point.
  initialDoc: {
    type: Object as PropType<JSONContent | null>,
    default: null,
  },
  // More Tiptap extensions, appended (a collaboration plugin, a page link).
  extensions: {
    type: Array as PropType<AnyExtension[]>,
    default: () => [],
  },
  // "document": no frame and no toolbar: a menu over selected text, a bar
  // above a phone's keyboard, a table's own bar while the caret is in it.
  // "boxed" keeps its toolbar.
  variant: {
    type: String as PropType<"boxed" | "document">,
    default: "boxed",
  },
  // A "/" menu: the built-in formatting entries, then slashItems.
  slash: { type: Boolean, default: false },
  slashItems: {
    type: Array as PropType<SlashItem[]>,
    default: () => [],
  },
  // Markdown mode: a Visual | Markdown switch to edit the raw source.
  rawToggle: { type: Boolean, default: false },
  // Markdown mode, for whoever writes a page template: its hints, the values
  // its pages are filled with and what AI notes may write show as objects, and
  // "/" offers them. The Markdown keeps their codes.
  template: {
    type: Object as PropType<{ variables: TemplateVariable[] } | null>,
    default: null,
  },
  // A selector to render the ? and Visual | Markdown controls into, such as
  // a page's top bar; they then show as icons. Empty keeps them above the text.
  controlsTo: { type: String, default: "" },
  // A + and a drag grip beside each top-level block; Alt+Shift+↑/↓ moves it.
  blockHandles: { type: Boolean, default: false },
  // Code blocks of these languages render through the component, given
  // { code, update(code), remove() }; the Markdown is unchanged.
  codeBlockViews: {
    type: Object as PropType<Record<string, Component>>,
    default: () => ({}),
  },
  // More lines for the ? list (how to invoke what the consumer adds); href is
  // a guide to open.
  tips: {
    type: Array as PropType<{ keys: string; label: string; href?: string }[]>,
    default: () => [],
  },
  // Markdown mode: what a link opens (Cmd/Ctrl-click, Alt+Enter, the link
  // card's Open). Without it a web address opens in a new tab.
  resolveLink: {
    type: Function as PropType<ResolveLink>,
    default: undefined,
  },
  // Markdown view: a short marker shown instead of a link target it names.
  linkMarker: {
    type: Function as PropType<(href: string) => string | null>,
    default: undefined,
  },
  // Markdown mode: images are pasted, dropped or picked, and kept by the
  // host. Without it the editor has none, as before.
  images: {
    type: Object as PropType<EditorImages>,
    default: undefined,
  },
  // Document mode: more under a table's More menu, such as a download.
  tableActions: {
    type: Array as PropType<TableAction[]>,
    default: () => [],
  },
  // Ready-made tables in the "/" menu, in the person's language.
  tableStarters: {
    type: Array as PropType<TableStarter[]>,
    default: () => [],
  },
});

const emit = defineEmits<{
  update: [html: string];
  "update:markdown": [markdown: string, doc: JSONContent];
  // Images are on their way: leaving now loses them.
  uploading: [on: boolean];
}>();
const markdown = computed(() => props.format === "markdown");
const document = computed(() => props.variant === "document");
const { t } = useI18n();
const slashMenu = useSlashMenu(() => [
  ...(editor.value?.isActive("table") ? tableItems() : []),
  ...formatSlashItems(t, t("editor.slash.format")),
  ...templateSlashItems.value,
  ...starterItems.value,
  ...imageSlashItems.value,
  ...props.slashItems,
]);
// In a page, "/" in a table offers what its bar does. "/row" and "/column"
// then Enter add one, as they do without the bar.
const firstInTable = (item: SlashItem) =>
  item.key === "add-row" || item.key === "add-column" ? 0 : 1;
function tableItems(): SlashItem[] {
  if (!tools.value) return tableSlashItems(t, t("editor.slash.inTable"));
  const items = tools.value.groups().flatMap((g) =>
    g.items
      .filter(
        (i) =>
          !i.disabled &&
          (g.key === "total" || g.key === "calculate" || g.key === "more")
      )
      .map((i) => ({
        key: i.key,
        label: i.label,
        icon: i.icon ?? g.icon,
        group: t("editor.slash.inTable"),
        keywords: ["table", g.label],
        run: (e: Editor, range: { from: number; to: number }) => {
          e.chain().focus().deleteRange(range).run();
          tools
            .value!.groups()
            .flatMap((x) => x.items)
            .find((x) => x.key === i.key)
            ?.run();
        },
      }))
  );
  return items.sort((a, b) => firstInTable(a) - firstInTable(b));
}
// In a template: a hint, and what AI notes may do. The host's slashItems add
// what a page is filled with.
const templateSlashItems = computed<SlashItem[]>(() => {
  if (!props.template) return [];
  const item = (
    key: string,
    icon: Component,
    keywords: string[],
    run: (e: Editor) => void
  ): SlashItem => ({
    key,
    label: t(`editor.template.menu.${key}`),
    icon,
    group: t("editor.template.group"),
    keywords,
    run: (e, range) => {
      e.chain().focus().deleteRange(range).run();
      run(e as Editor);
    },
  });
  return [
    item("hint", MessageSquareText, ["prompt", "note", "help"], (e) =>
      e.chain().focus().setNode("templateHint").run()
    ),
    item("aiSwitch", Sparkles, ["ai", "notes"], (e) => toggleSectionAi(e)),
    item("noHeadings", Heading, ["ai", "notes"], (e) => {
      if (e.state.doc.firstChild?.type.name !== "templateNoHeadings")
        e.commands.insertContentAt(0, { type: "templateNoHeadings" });
    }),
  ];
});
const starterItems = computed<SlashItem[]>(() =>
  props.tableStarters.map((s) => ({
    key: s.key,
    label: s.label,
    icon: s.icon ?? TableIcon,
    group: t("editor.table.starters"),
    keywords: ["table", ...s.keywords],
    run: (e, range) => {
      const made = fromMarkdown(s.markdown).content ?? [];
      e.chain().focus().deleteRange(range).insertContent(made).run();
      selectFirstRow(e as Editor);
    },
  }))
);
// The first example is selected, to be typed over.
function selectFirstRow(e: Editor) {
  let at = -1;
  const before = e.state.selection.from;
  e.state.doc.descendants((node, pos) => {
    if (node.type.name === "table" && pos < before) at = pos;
    return !node.isTextblock;
  });
  const table = e.state.doc.nodeAt(at);
  if (table?.type.name !== "table" || table.childCount < 2) return;
  const cell = cellPos(table, at, { row: 1, col: 0 });
  const size = table.child(1).child(0).content.size;
  e.commands.setTextSelection({ from: cell + 2, to: cell + size });
}
const uploads = useImageUploads(() => props.images);
watch(uploads.busy, (on) => emit("uploading", on));
const imageInput = ref<HTMLInputElement | null>(null);
const cameraInput = ref<HTMLInputElement | null>(null);
const imageSlashItems = computed<SlashItem[]>(() => {
  if (!props.images) return [];
  const item = (
    key: string,
    label: string,
    icon: Component,
    input: Ref<HTMLInputElement | null>
  ): SlashItem => ({
    key,
    label,
    icon,
    group: t("editor.slash.format"),
    keywords: ["picture", "photo", "screenshot"],
    run: (e, range) => {
      e.chain().focus().deleteRange(range).run();
      input.value?.click();
    },
  });
  return [
    item("image", t("editor.image.insert"), ImageIcon, imageInput),
    ...(props.images.camera
      ? [item("camera", t("editor.image.camera"), Camera, cameraInput)]
      : []),
  ];
});
function pickImages(e: Event) {
  const input = e.target as HTMLInputElement;
  uploads.pick(input.files);
  input.value = "";
}
const templateWords = () => ({
  hint: t("editor.template.hint"),
  hintPlaceholder: t("editor.template.hintPlaceholder"),
  addHint: t("editor.template.addHint"),
  aiOn: t("editor.template.aiOn"),
  aiOff: t("editor.template.aiOff"),
  aiSwitch: (heading: string) => t("editor.template.aiSwitch", { heading }),
  aiAbout: t("editor.template.aiAbout"),
  noHeadings: t("editor.template.noHeadings"),
  remove: t("editor.template.remove"),
  unknown: t("editor.template.unknown"),
});
const parse = (text: string) =>
  fromMarkdown(text, props.images?.owns, {
    variables: props.template?.variables.map((v) => v.name),
  });
// While the caret is in a table, the toolbar's Table menu changes its shape,
// each action in words (office#181).
const boxedTableActions = computed(() => {
  const chain = () => editor.value!.chain().focus();
  return [
    {
      name: "add-row",
      label: t("editor.slash.addRow"),
      icon: BetweenHorizontalEnd,
      run: () => chain().addRowAfter().run(),
    },
    {
      name: "add-column",
      label: t("editor.slash.addColumn"),
      icon: BetweenVerticalEnd,
      run: () => chain().addColumnAfter().run(),
    },
    {
      name: "delete-row",
      label: t("editor.slash.deleteRow"),
      icon: Rows3,
      run: () => chain().deleteRow().run(),
    },
    {
      name: "delete-column",
      label: t("editor.slash.deleteColumn"),
      icon: Columns3,
      run: () => chain().deleteColumn().run(),
    },
    {
      name: "delete-table",
      label: t("editor.slash.deleteTable"),
      icon: Trash2,
      danger: true,
      run: () => chain().deleteTable().run(),
    },
  ];
});
const tableMenuOpen = ref(false);
const root = ref<HTMLElement | null>(null);
const tools = ref<InstanceType<typeof TableTools> | null>(null);
// What a result, "=" and a paste ask of the table's tools (office ADR 124).
const formulaHooks: FormulaHooks = {
  open: (pos, typed) => tools.value?.openResult(pos, typed),
  write: () => tools.value?.write(),
  words: {
    check: (n) => t("editor.table.check", { n }, n),
    problem: () => t("editor.table.cannot"),
    skipped: (n) => t("editor.table.skipped", { n }, n),
    calculated: () => t("editor.table.calculated"),
  },
};
const pasted: PasteHooks = {
  tooLarge: (size, limit) =>
    sayAboutTable(t("editor.table.pasteTooLarge", { size, limit })),
  done: (rows, titles, other) =>
    sayAboutTable(
      `${t("editor.table.pasted", { n: rows }, rows)} ${t(titles ? "editor.table.firstIsTitles" : "editor.table.titlesAdded")}`,
      {
        label: t(titles ? "editor.table.countIt" : "editor.table.useTitles"),
        run: other,
      }
    ),
};
const pasteRefused = ref("");
function sayAboutTable(
  text: string,
  action?: { label: string; run: () => void }
) {
  void nextTick(() => {
    if (editor.value?.isActive("table") && tools.value)
      tools.value.say(text, action);
    else pasteRefused.value = text;
  });
}
// Back to the cell once the Table menu has closed and given focus away.
function refocus() {
  setTimeout(() => {
    if (editor.value && !editor.value.isDestroyed)
      editor.value.commands.focus();
  });
}
// Turn into: a click on the grip offers the kinds a block can become.
const turnOpen = ref(false);
const turnFrom = ref(0);
const turnCurrent = ref<TurnKind | null>(null);
const TURN_ICONS: Record<TurnKind, Component> = {
  text: Pilcrow,
  h2: Heading2,
  h3: Heading3,
  bullet: List,
  numbered: ListOrdered,
  quote: Quote,
  code: Code2,
};
const TURN_LABELS: Record<TurnKind, string> = {
  text: "editor.slash.text",
  h2: "editor.slash.heading2",
  h3: "editor.slash.heading3",
  bullet: "editor.slash.bulletList",
  numbered: "editor.slash.orderedList",
  quote: "editor.slash.quote",
  code: "editor.slash.codeBlock",
};
const turnItems = computed(() =>
  TURN_KINDS.map((key) => ({
    key,
    icon: TURN_ICONS[key],
    label: t(TURN_LABELS[key]),
  }))
);
function openTurnInto() {
  const node = editor.value?.state.doc.nodeAt(handle.state.from);
  const turnable = node && turnableKind(node);
  if (!turnable) return;
  turnFrom.value = handle.state.from;
  turnCurrent.value = turnable.kind;
  turnOpen.value = true;
}
const helpOpen = ref(false);
// The ? list: what the editor itself offers, then the consumer's tips.
const allTips = computed<{ keys: string; label: string; href?: string }[]>(
  () => [
    ...(props.slash ? [{ keys: "/", label: t("editor.tips.slash") }] : []),
    { keys: "## · - · 1. · >", label: t("editor.tips.markdown") },
    { keys: "**b** · *i* · `c`", label: t("editor.tips.inline") },
    ...(props.blockHandles
      ? [{ keys: "Alt+Shift+↑/↓", label: t("editor.tips.move") }]
      : []),
    { keys: "Tab", label: t("editor.tips.tableTab") },
    ...(markdown.value
      ? [{ keys: "⌘/Ctrl+click", label: t("editor.tips.openLink") }]
      : []),
    ...(props.images ? [{ keys: "/image", label: t("editor.image.tip") }] : []),
    ...props.tips,
  ]
);
const handle = useBlockHandle();
const surface = ref<HTMLElement | null>(null);
const raw = ref(false);
const rawText = ref("");
const rawFocused = ref(false);
let applyingRaw = false;
let rawTimer: ReturnType<typeof setTimeout> | undefined;

// The raw source applies to the document as one change, so collaborators and
// undo see it like any edit.
function applyRaw() {
  clearTimeout(rawTimer);
  const ed = editor.value;
  if (!ed || toMarkdown(ed.getJSON()) === rawText.value) return;
  applyingRaw = true;
  ed.commands.setContent(parse(rawText.value), { emitUpdate: true });
  applyingRaw = false;
}

function setRaw(on: boolean) {
  if (on === raw.value || !editor.value) return;
  if (on) rawText.value = toMarkdown(editor.value.getJSON());
  else applyRaw();
  raw.value = on;
}

watch(rawText, () => {
  if (!raw.value) return;
  clearTimeout(rawTimer);
  rawTimer = setTimeout(applyRaw, 300);
});
// Underline has no Markdown form.
const NOT_IN_MARKDOWN = ["underline"];

// shallowRef: a deep ref would wrap ProseMirror's state in proxies, which
// breaks plugins that compare it by identity (collaboration).
const editor = shallowRef<Editor | null>(null) as Ref<Editor | null>;

const toolbarActions = computed(() => [
  {
    name: "bold",
    icon: "bold",
    isActive: () => editor.value?.isActive("bold") ?? false,
    handler: () => editor.value?.chain().focus().toggleBold().run(),
  },
  {
    name: "italic",
    icon: "italic",
    isActive: () => editor.value?.isActive("italic") ?? false,
    handler: () => editor.value?.chain().focus().toggleItalic().run(),
  },
  {
    name: "strike",
    icon: "strikethrough",
    isActive: () => editor.value?.isActive("strike") ?? false,
    handler: () => editor.value?.chain().focus().toggleStrike().run(),
  },
  {
    name: "underline",
    icon: "underline",
    isActive: () => editor.value?.isActive("underline") ?? false,
    handler: () => editor.value?.chain().focus().toggleUnderline().run(),
  },
  {
    name: "code",
    icon: "code",
    isActive: () => editor.value?.isActive("code") ?? false,
    handler: () => editor.value?.chain().focus().toggleCode().run(),
  },
  {
    name: "h1",
    label: "H1",
    isActive: () => editor.value?.isActive("heading", { level: 1 }) ?? false,
    handler: () =>
      editor.value?.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    name: "h2",
    label: "H2",
    isActive: () => editor.value?.isActive("heading", { level: 2 }) ?? false,
    handler: () =>
      editor.value?.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    name: "h3",
    label: "H3",
    isActive: () => editor.value?.isActive("heading", { level: 3 }) ?? false,
    handler: () =>
      editor.value?.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    name: "bulletList",
    icon: "list",
    isActive: () => editor.value?.isActive("bulletList") ?? false,
    handler: () => editor.value?.chain().focus().toggleBulletList().run(),
  },
  {
    name: "orderedList",
    icon: "list-ordered",
    isActive: () => editor.value?.isActive("orderedList") ?? false,
    handler: () => editor.value?.chain().focus().toggleOrderedList().run(),
  },
  {
    name: "blockquote",
    icon: "quote",
    isActive: () => editor.value?.isActive("blockquote") ?? false,
    handler: () => editor.value?.chain().focus().toggleBlockquote().run(),
  },
  {
    name: "codeBlock",
    icon: "code-2",
    isActive: () => editor.value?.isActive("codeBlock") ?? false,
    handler: () => editor.value?.chain().focus().toggleCodeBlock().run(),
  },
  {
    name: "horizontalRule",
    icon: "minus",
    isActive: () => false,
    handler: () => editor.value?.chain().focus().setHorizontalRule().run(),
  },
  {
    name: "undo",
    icon: "undo",
    isActive: () => false,
    handler: () => editor.value?.chain().focus().undo().run(),
  },
  {
    name: "redo",
    icon: "redo",
    isActive: () => false,
    handler: () => editor.value?.chain().focus().redo().run(),
  },
]);

const activeToolbarActions = computed(() => {
  return toolbarActions.value.filter(
    (btn) =>
      props.activeButtons.includes(btn.name) &&
      !(markdown.value && NOT_IN_MARKDOWN.includes(btn.name))
  );
});

// Cmd/Ctrl held: links show the pointer, since a click then opens them.
const modKey = ref(false);
const trackModKey = (e: KeyboardEvent) =>
  (modKey.value = e.metaKey || e.ctrlKey);
const dropModKey = () => (modKey.value = false);

onMounted(() => {
  window.addEventListener("keydown", trackModKey);
  window.addEventListener("keyup", trackModKey);
  window.addEventListener("blur", dropModKey);
  editor.value = markdown.value
    ? new Editor({
        content: props.initialDoc ?? parse(props.initialContent),
        extensions: [
          StarterKit.configure({
            heading: { levels: [1, 2, 3, 4] },
            underline: false,
            link: { openOnClick: false },
            codeBlock: Object.keys(props.codeBlockViews).length ? false : {},
          }),
          ...(Object.keys(props.codeBlockViews).length
            ? [
                CodeBlock.extend<
                  CodeBlockOptions & { views: Record<string, Component> }
                >({
                  addOptions() {
                    return {
                      ...(this.parent?.() as CodeBlockOptions),
                      views: {} as Record<string, Component>,
                    };
                  },
                  addNodeView() {
                    return VueNodeViewRenderer(CodeBlockView);
                  },
                }).configure({ views: props.codeBlockViews }),
              ]
            : []),
          ...(props.slash ? [slashMenu.extension] : []),
          ...(props.slash && document.value
            ? [emptyLineHint(() => t("editor.slashHint"))]
            : []),
          ...(props.blockHandles ? [BlockKeys] : []),
          ...(props.template
            ? templateExtensions(
                () => props.template?.variables ?? [],
                templateWords
              )
            : [sectionHints]),
          linkOpening(() => props.resolveLink),
          ...(props.images ? [imageNode(props.images), uploads.extension] : []),
          Table,
          TableRow,
          FormulaTableCell,
          FormulaTableHeader,
          formulaNode(formulaHooks),
          formulaExtension(formulaHooks),
          pasteTables(pasted),
          ...props.extensions,
        ],
        onUpdate: () => {
          const doc = editor.value?.getJSON() ?? { type: "doc" };
          const md = toMarkdown(doc);
          // Someone else's change while the raw source is shown, not typed in.
          if (raw.value && !applyingRaw && !rawFocused.value)
            rawText.value = md;
          emit("update:markdown", md, doc);
        },
      })
    : new Editor({
        content: props.initialContent,
        extensions: [
          StarterKit,
          Underline,
          Table.configure({
            resizable: true,
          }),
          TableRow,
          TableCell,
          TableHeader,
          ...props.extensions,
        ],
        onUpdate: () => {
          emit("update", editor.value?.getHTML() ?? "");
        },
      });
});

watch(editor, (ed) => {
  if (!ed) return;
  uploads.attach(ed);
  if (props.slash) slashMenu.attach(ed);
  if (props.blockHandles) handle.attach(ed);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", trackModKey);
  window.removeEventListener("keyup", trackModKey);
  window.removeEventListener("blur", dropModKey);
  clearTimeout(rawTimer);
  uploads.dispose();
  editor.value?.destroy();
});

defineExpose({ editor });
</script>

<style>
.ProseMirror:focus {
  outline: none;
}
.md-modkey .ProseMirror a {
  cursor: pointer;
}
/* Room for the Table bar above a page's first block. */
@media (min-width: 768px) {
  .md-document .ProseMirror > :is(table, .tableWrapper):first-child {
    margin-top: 2.75rem;
  }
}
/* A result: calculated, so tinted and underlined rather than only coloured. */
.md-result {
  border-radius: 0.2rem;
  padding: 0 0.2em;
  background: hsl(var(--primary) / 0.07);
  border-bottom: 1px dotted hsl(var(--muted-foreground));
  cursor: pointer;
}
.md-result small {
  color: hsl(var(--muted-foreground));
  font-weight: 400;
}
.md-result-empty {
  display: inline-block;
  min-width: 1.5em;
  min-height: 1.2em;
}
.md-result-problem {
  background: hsl(var(--error) / 0.12);
  text-decoration: underline wavy hsl(var(--error));
  text-underline-offset: 3px;
  border-bottom: 0;
}
.md-result.ProseMirror-selectednode {
  outline: 2px solid hsl(var(--ring));
}
.ProseMirror .md-used-cell {
  outline: 2px dashed hsl(var(--ring));
  outline-offset: -2px;
}
/* An empty document shows it without focus too, so a new page says where to
   write (office#688). */
.ProseMirror:focus .md-hint::before,
.ProseMirror > .md-hint:only-child::before,
.ProseMirror .md-section-hint::before {
  content: attr(data-hint);
  float: left;
  height: 0;
  pointer-events: none;
  color: hsl(var(--muted-foreground) / 0.6);
}
/* A section's hint is read, not just glimpsed: full contrast, and a long one
   wraps. The float takes no width, so the caret stays at the line's start, and
   the line is as tall as the words. */
.ProseMirror .md-section-hint {
  display: flow-root;
}
.ProseMirror .md-section-hint::before {
  width: 100%;
  margin-right: -100%;
  height: auto;
  color: hsl(var(--muted-foreground));
}
.ProseMirror .md-hint-gone {
  display: none;
}
/* A page template's objects: hints, values, AI notes' switches. */
.ProseMirror .md-template-hint {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  padding: 0.25rem 0.625rem;
  border: 1px dashed hsl(var(--border));
  border-radius: 0.375rem;
  color: hsl(var(--muted-foreground));
}
.ProseMirror .md-template-hint::before {
  content: attr(data-label);
  flex: none;
  font-size: 0.75rem;
  font-weight: 600;
}
.ProseMirror .md-template-hint[data-placeholder]::after {
  content: attr(data-placeholder);
  opacity: 0.7;
  pointer-events: none;
}
.md-variable {
  border-radius: 0.375rem;
  padding: 0.05em 0.4em;
  background: hsl(var(--primary) / 0.1);
  white-space: nowrap;
}
.md-variable.ProseMirror-selectednode,
.md-template-rule.ProseMirror-selectednode {
  outline: 2px solid hsl(var(--ring));
}
.md-variable-link {
  border-radius: 0.375rem;
  background: hsl(var(--primary) / 0.1);
}
.md-variable-unknown {
  text-decoration: underline wavy hsl(var(--error));
  text-underline-offset: 3px;
}
.md-section-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin: 0.25rem 0 0.5rem;
}
.md-section-tools button,
.md-template-rule button {
  border-radius: 0.375rem;
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
  line-height: 1.25rem;
  color: hsl(var(--muted-foreground));
}
.md-section-tools button {
  border: 1px solid hsl(var(--border));
}
.md-ai-switch[aria-checked="false"] {
  background: hsl(var(--muted));
  color: hsl(var(--foreground));
}
.md-section-tools button:hover,
.md-template-rule button:hover {
  background: hsl(var(--muted));
  color: hsl(var(--foreground));
}
.md-section-tools button:focus-visible,
.md-template-rule button:focus-visible {
  outline: 2px solid hsl(var(--ring));
}
@media (pointer: coarse) {
  .md-section-tools button,
  .md-template-rule button {
    min-height: 2.75rem;
    padding-inline: 0.75rem;
  }
}
.md-template-rule {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0.5rem 0;
  font-size: 0.875rem;
  color: hsl(var(--muted-foreground));
}
</style>
