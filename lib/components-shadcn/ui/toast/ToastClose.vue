<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { X } from "lucide-vue-next";
import { cn } from "../../utils";
import { type HTMLAttributes } from "vue";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const { t } = useI18n();
const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <button
    type="button"
    :aria-label="t('actions.close')"
    :class="
      cn(
        'absolute right-2 top-2 rounded-md p-1 text-current opacity-70 transition-opacity hover:opacity-100 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-current',
        props.class
      )
    "
    @click="emit('close')"
  >
    <X class="h-4 w-4" />
  </button>
</template>
