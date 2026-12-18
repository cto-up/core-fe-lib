<template>
  <BUploader
    accept="image/png,image/jpeg,image/webp"
    :max-file-size="MAX_PICTURE_BYTES"
    :aspect-ratio="1"
    :image-mode="true"
    :post-end-point="postEndPoint"
    :get-end-point="getEndPoint"
    :removable="removable"
    @uploaded="emit('uploaded')"
    @removed="emit('removed')"
  />
</template>

<script setup lang="ts">
import BUploader from "./BUploader.vue";

/** The server's limit (maxPictureBytes in core-lib). */
const MAX_PICTURE_BYTES = 5 * 1024 * 1024;

/** The picture of a person or of an AI agent: one set of rules for both. */
defineProps<{
  postEndPoint: string;
  getEndPoint: string;
  /** Offers Remove; the caller deletes the picture on `removed`. */
  removable?: boolean;
}>();
const emit = defineEmits<{ uploaded: []; removed: [] }>();
</script>
