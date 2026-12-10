<script setup lang="ts">
import { type HTMLAttributes, computed } from "vue";
import {
  AlertDialogDescription,
  type AlertDialogDescriptionProps,
} from "radix-vue";
import { cn } from "../../utils";

const props = defineProps<
  AlertDialogDescriptionProps & { class?: HTMLAttributes["class"] }
>();

const delegatedProps = computed(() => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- drops class
  const { class: _, ...delegated } = props;

  return delegated;
});
</script>

<template>
  <AlertDialogDescription
    v-bind="delegatedProps"
    :class="
      cn('text-sm text-muted-foreground [overflow-wrap:anywhere]', props.class)
    "
  >
    <slot />
  </AlertDialogDescription>
</template>
