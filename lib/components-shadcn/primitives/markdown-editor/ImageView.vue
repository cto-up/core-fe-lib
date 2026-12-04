<template>
  <!-- mousedown.prevent: as in ImageUpload. -->
  <NodeViewWrapper
    as="span"
    class="block max-w-full"
    contenteditable="false"
    data-test="md-image"
  >
    <span
      class="block w-fit max-w-full rounded-md"
      :class="selected ? 'ring-2 ring-ring' : ''"
      @mousedown.prevent
    >
      <component
        :is="extension.options.view"
        :url="String(node.attrs.src)"
        :alt="String(node.attrs.alt)"
      />
    </span>
    <span class="flex items-center gap-1 text-sm">
      <input
        :value="node.attrs.alt"
        type="text"
        class="min-w-0 flex-1 rounded-md bg-transparent px-1 py-1 text-muted-foreground placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :placeholder="t('editor.image.describe')"
        :aria-label="t('editor.image.describe')"
        data-test="md-image-alt"
        @input="describe(($event.target as HTMLInputElement).value)"
        @keydown.enter.prevent="leave"
      />
      <button
        type="button"
        class="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        :aria-label="t('editor.image.removeImage')"
        :title="t('editor.image.removeImage')"
        data-test="md-image-remove"
        @mousedown.prevent
        @click="deleteNode"
      >
        <Trash2 class="h-4 w-4" />
      </button>
    </span>
  </NodeViewWrapper>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Trash2 } from "lucide-vue-next";
import { NodeViewWrapper, nodeViewProps } from "@tiptap/vue-3";

// A stored image in the editor, its description (the alt text) under it.
const props = defineProps(nodeViewProps);
const { t } = useI18n();

// An attribute step, not updateAttributes: that replaces the node, and would
// bring back an image someone else deletes at the same time.
function describe(alt: string) {
  const pos = props.getPos();
  const { state, view } = props.editor;
  if (typeof pos === "number")
    view.dispatch(state.tr.setNodeAttribute(pos, "alt", alt));
}

function leave() {
  const pos = props.getPos();
  if (typeof pos !== "number") return;
  props.editor.commands.setTextSelection(pos + 1);
  props.editor.view.focus();
}
</script>
