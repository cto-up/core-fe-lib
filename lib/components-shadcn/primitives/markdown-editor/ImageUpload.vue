<template>
  <!-- mousedown.prevent: a click must not focus the editor, whose toolbar then
       appears and moves the button away from the pointer. -->
  <span
    class="my-2 block max-w-full text-sm"
    contenteditable="false"
    data-test="md-image-upload"
    @mousedown.prevent
  >
    <img
      v-if="!broken"
      :src="image.preview"
      alt=""
      draggable="false"
      class="block h-auto max-w-full rounded-md opacity-60"
      @error="broken = true"
    />
    <span
      v-if="image.error"
      role="alert"
      class="mt-1 flex flex-wrap items-center gap-2 text-error"
    >
      <span class="min-w-0 break-words"
        >{{ image.file.name }}:
        {{
          image.error === "failed" ? t("editor.image.failed") : image.error
        }}</span
      >
      <Button
        size="sm"
        variant="outline"
        data-test="md-image-retry"
        @click="emit('retry')"
        >{{ t("editor.image.retry") }}</Button
      >
      <Button
        size="sm"
        variant="ghost"
        data-test="md-image-cancel"
        @click="emit('remove')"
        >{{ t("editor.image.remove") }}</Button
      >
    </span>
    <span v-else class="mt-1 flex items-center gap-2">
      <span
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="percent"
        :aria-label="t('editor.image.uploading', { name: image.file.name })"
        class="h-1.5 w-40 max-w-full overflow-hidden rounded-full bg-muted"
      >
        <span
          class="block h-full rounded-full bg-primary"
          :style="{ width: `${percent}%` }"
        />
      </span>
      <span class="font-mono text-xs text-muted-foreground" aria-hidden="true"
        >{{ percent }}%</span
      >
      <Button
        size="sm"
        variant="ghost"
        data-test="md-image-cancel"
        @click="emit('remove')"
        >{{ t("editor.image.remove") }}</Button
      >
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "../../ui/button";
import type { PendingImage } from "./images";

// An image while it is uploaded, or after its upload failed.
const props = defineProps<{ image: PendingImage }>();
const emit = defineEmits<{ retry: []; remove: [] }>();
const { t } = useI18n();
/** A file the browser cannot show (a HEIC photo). */
const broken = ref(false);
const percent = computed(() => Math.round(props.image.progress * 100));
</script>
