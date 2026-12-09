<template>
  <Teleport to="body">
    <div
      v-if="open"
      ref="menu"
      role="toolbar"
      :aria-label="t('editor.format.label')"
      class="fixed z-[70] hidden items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-ambient md:flex"
      :style="{ top: `${y}px`, left: `${x}px` }"
      data-test="md-selection-menu"
      @mousedown="keepFocus"
      @focusout="onFocusOut"
    >
      <form
        v-if="linking"
        class="flex items-center gap-1"
        @submit.prevent="applyLink"
      >
        <input
          ref="linkInput"
          v-model="href"
          type="url"
          class="h-8 w-64 rounded-md border bg-background px-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          :placeholder="t('editor.format.linkPlaceholder')"
          :aria-label="t('editor.format.link')"
          data-test="md-link-input"
          @keydown.esc.prevent="closeLink"
        />
        <Button type="submit" size="sm" class="h-8">
          {{ t("editor.format.linkApply") }}
        </Button>
      </form>
      <div
        v-else-if="card"
        class="flex items-center gap-0.5"
        data-test="md-link-card"
      >
        <Lock
          v-if="card.locked"
          class="mx-1 h-4 w-4 text-muted-foreground"
          :aria-label="t('editor.link.locked')"
          data-test="md-link-locked"
        />
        <LinkIcon v-else class="mx-1 h-4 w-4 text-muted-foreground" />
        <span class="max-w-56 truncate px-1 text-sm" :title="card.href">
          {{ card.text }}
        </span>
        <Button
          v-if="card.open"
          size="sm"
          variant="ghost"
          class="h-8 gap-1 px-2"
          data-test="md-link-open"
          @click="card.open"
        >
          {{ t("editor.link.open") }}
          <ArrowUpRight class="h-4 w-4" />
        </Button>
        <span class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <Button
          size="sm"
          variant="ghost"
          class="h-8 w-8 p-0"
          :aria-label="t('editor.link.edit')"
          :title="t('editor.link.edit')"
          data-test="md-link-edit"
          @click="openLink"
        >
          <Pencil class="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          class="h-8 w-8 p-0"
          :aria-label="t('editor.link.remove')"
          :title="t('editor.link.remove')"
          data-test="md-link-remove"
          @click="removeLink"
        >
          <Unlink class="h-4 w-4" />
        </Button>
      </div>
      <template v-else>
        <Button
          v-for="m in MARKS"
          :key="m.name"
          size="sm"
          :variant="editor.isActive(m.name) ? 'default' : 'ghost'"
          class="h-8 w-8 p-0"
          :aria-label="t(`editor.format.${m.name}`)"
          :aria-pressed="editor.isActive(m.name)"
          :title="t(`editor.format.${m.name}`)"
          :data-test="`md-sel-${m.name}`"
          @click="editor.chain().focus().toggleMark(m.name).run()"
        >
          <component :is="m.icon" class="h-4 w-4" />
        </Button>
        <span class="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        <Button
          size="sm"
          :variant="editor.isActive('link') ? 'default' : 'ghost'"
          class="h-8 w-8 p-0"
          :aria-label="t('editor.format.link')"
          :aria-pressed="editor.isActive('link')"
          :title="t('editor.format.link')"
          data-test="md-sel-link"
          @click="openLink"
        >
          <LinkIcon class="h-4 w-4" />
        </Button>
        <slot />
      </template>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { TextSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/core";
import {
  ArrowUpRight,
  Bold,
  Code,
  Italic,
  Link as LinkIcon,
  Lock,
  Pencil,
  Strikethrough,
  Unlink,
} from "lucide-vue-next";
import { Button } from "../../ui/button";
import { linkAtCaret, linkTarget, type ResolveLink } from "./links";

const MARKS = [
  { name: "bold", icon: Bold },
  { name: "italic", icon: Italic },
  { name: "strike", icon: Strikethrough },
  { name: "code", icon: Code },
];
const MENU_HEIGHT = 44;

const props = defineProps<{ editor: Editor; resolveLink?: ResolveLink }>();
const { t } = useI18n();
const open = ref(false);
const x = ref(0);
const y = ref(0);
const linking = ref(false);
const href = ref("");
const menu = ref<HTMLElement | null>(null);
const linkInput = ref<HTMLInputElement | null>(null);
// The caret in a link, nothing selected: the link card instead of the marks.
const card = ref<{
  href: string;
  text: string;
  locked?: boolean;
  open?: () => void;
} | null>(null);
let focused = false;

function place() {
  if (linking.value) return;
  const ed = props.editor;
  const sel = ed.state.selection;
  const link = sel.empty ? linkAtCaret(ed.state) : null;
  if (
    !ed.isEditable ||
    !focused ||
    (sel.empty && !link) ||
    !(sel instanceof TextSelection) ||
    ed.isActive("codeBlock")
  ) {
    open.value = false;
    card.value = null;
    return;
  }
  card.value = link
    ? { ...link, ...linkTarget(link.href, props.resolveLink) }
    : null;
  const start = ed.view.coordsAtPos(sel.from);
  const end = ed.view.coordsAtPos(sel.to);
  y.value = Math.max(8, Math.min(start.top, end.top) - MENU_HEIGHT);
  x.value = Math.max(8, Math.min(start.left, window.innerWidth - 360));
  open.value = true;
}

// Buttons must not take focus from the text, or the selection disappears.
function keepFocus(e: MouseEvent) {
  if (!(e.target as HTMLElement).closest("input")) e.preventDefault();
}

function openLink() {
  href.value = props.editor.getAttributes("link").href ?? "";
  linking.value = true;
  void nextTick(() => linkInput.value?.focus());
}

function removeLink() {
  props.editor.chain().focus().extendMarkRange("link").unsetLink().run();
}

function closeLink() {
  linking.value = false;
  props.editor.commands.focus();
}

function applyLink() {
  const target = href.value.trim();
  const chain = props.editor.chain().focus().extendMarkRange("link");
  (target ? chain.setLink({ href: target }) : chain.unsetLink()).run();
  linking.value = false;
  place();
}

function onFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null;
  if (linking.value && !menu.value?.contains(next)) {
    linking.value = false;
    open.value = false;
  }
}

function onFocus() {
  focused = true;
  place();
}

function onBlur() {
  focused = false;
  if (!linking.value) open.value = false;
}

onMounted(() => {
  props.editor.on("selectionUpdate", place);
  props.editor.on("focus", onFocus);
  props.editor.on("blur", onBlur);
  window.addEventListener("scroll", place, true);
});

onBeforeUnmount(() => {
  props.editor.off("selectionUpdate", place);
  props.editor.off("focus", onFocus);
  props.editor.off("blur", onBlur);
  window.removeEventListener("scroll", place, true);
});
</script>
