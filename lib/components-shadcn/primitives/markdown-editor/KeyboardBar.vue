<template>
  <Teleport to="body">
    <div
      v-if="focused"
      role="toolbar"
      :aria-label="t('editor.format.label')"
      class="fixed inset-x-0 z-[75] flex items-center justify-around border-t bg-background px-2 py-1 md:hidden"
      :style="{ bottom: `${keyboard}px` }"
      data-test="md-keyboard-bar"
      @pointerdown.prevent
      @mousedown.prevent
    >
      <Button
        v-for="b in buttons.filter((b) => !b.shown || b.shown())"
        :key="b.name"
        size="sm"
        :variant="b.active?.() ? 'default' : 'ghost'"
        class="h-10 w-10 p-0"
        :aria-label="b.label"
        :aria-pressed="b.active ? b.active() : undefined"
        :data-test="`md-kb-${b.name}`"
        @click="b.run"
      >
        <component :is="b.icon" class="h-5 w-5" />
      </Button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import type { Editor } from "@tiptap/core";
import {
  ArrowUpRight,
  Bold,
  Image as ImageIcon,
  Italic,
  List,
  Slash,
  Table as TableIcon,
} from "lucide-vue-next";
import { Button } from "../../ui/button";
import { linkAtCaret, linkTarget, type ResolveLink } from "./links";

const props = defineProps<{
  editor: Editor;
  images: boolean;
  resolveLink?: ResolveLink;
}>();
const emit = defineEmits<{ pickImage: []; table: [] }>();
const { t } = useI18n();
const focused = ref(false);
// The on-screen keyboard's height, so the bar rides on top of it.
const keyboard = ref(0);

function measure() {
  const vv = window.visualViewport;
  keyboard.value = vv
    ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
    : 0;
}

// A "/" where the menu opens: at the start of a block or after a space.
function slash() {
  const { $from } = props.editor.state.selection;
  const before = $from.parent.textBetween(0, $from.parentOffset);
  const text = !before || /\s$/.test(before) ? "/" : " /";
  props.editor.chain().focus().insertContent(text).run();
}

// The link the caret is in, when it opens anything.
function caretLinkOpen() {
  const link = linkAtCaret(props.editor.state);
  return link ? linkTarget(link.href, props.resolveLink).open : undefined;
}

const buttons = computed<
  {
    name: string;
    label: string;
    icon: unknown;
    run: () => void;
    active?: () => boolean;
    shown?: () => boolean;
  }[]
>(() => [
  {
    name: "bold",
    label: t("editor.format.bold"),
    icon: Bold,
    active: () => props.editor.isActive("bold"),
    run: () => props.editor.chain().focus().toggleBold().run(),
  },
  {
    name: "italic",
    label: t("editor.format.italic"),
    icon: Italic,
    active: () => props.editor.isActive("italic"),
    run: () => props.editor.chain().focus().toggleItalic().run(),
  },
  {
    name: "list",
    label: t("editor.format.list"),
    icon: List,
    active: () => props.editor.isActive("bulletList"),
    run: () => props.editor.chain().focus().toggleBulletList().run(),
  },
  {
    name: "table",
    label: t("editor.table.label"),
    icon: TableIcon,
    shown: () => props.editor.isActive("table"),
    run: () => emit("table"),
  },
  { name: "slash", label: t("editor.format.slash"), icon: Slash, run: slash },
  {
    name: "open-link",
    label: t("editor.link.open"),
    icon: ArrowUpRight,
    shown: () => !!caretLinkOpen(),
    run: () => caretLinkOpen()?.(),
  },
  ...(props.images
    ? [
        {
          name: "image",
          label: t("editor.image.insert"),
          icon: ImageIcon,
          run: () => emit("pickImage"),
        },
      ]
    : []),
]);

const onFocus = () => {
  measure();
  focused.value = true;
};
const onBlur = () => (focused.value = false);

onMounted(() => {
  props.editor.on("focus", onFocus);
  props.editor.on("blur", onBlur);
  window.visualViewport?.addEventListener("resize", measure);
  window.visualViewport?.addEventListener("scroll", measure);
});

onBeforeUnmount(() => {
  props.editor.off("focus", onFocus);
  props.editor.off("blur", onBlur);
  window.visualViewport?.removeEventListener("resize", measure);
  window.visualViewport?.removeEventListener("scroll", measure);
});
</script>
