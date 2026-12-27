<!-- eslint-disable vue/multi-word-component-names -- shadcn primitive name -->
<script setup lang="ts">
import { computed } from "vue";
import { SliderRange, SliderRoot, SliderThumb, SliderTrack } from "radix-vue";

// One value between two bounds. null is a slider nobody has moved: the handle
// waits at the start, hollow, and the first touch or key gives it a value.
const props = withDefaults(
  defineProps<{
    modelValue: number | null;
    min: number;
    max: number;
    step?: number;
    disabled?: boolean;
    label: string;
    /** What a screen reader says of the value; the number without it. */
    valueText?: string;
  }>(),
  { step: 1, valueText: undefined }
);
const emit = defineEmits<{ "update:modelValue": [value: number] }>();

const unset = computed(() => props.modelValue === null);
const position = computed(() => [props.modelValue ?? props.min]);

function moved(values: number[] | undefined) {
  if (values?.length) emit("update:modelValue", values[0]);
}

// At the start already, so no move is reported: choosing the lowest value.
function chooseLowest() {
  if (unset.value && !props.disabled) emit("update:modelValue", props.min);
}
</script>

<template>
  <SliderRoot
    :model-value="position"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    class="relative flex h-6 w-full touch-none select-none items-center data-[disabled]:opacity-50"
    @update:model-value="moved"
    @pointerup="chooseLowest"
    @keydown.home="chooseLowest"
    @keydown.enter.prevent="chooseLowest"
    @keydown.space.prevent="chooseLowest"
    @keydown.left="chooseLowest"
    @keydown.down="chooseLowest"
  >
    <SliderTrack
      class="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted-foreground/25"
    >
      <SliderRange v-if="!unset" class="absolute h-full bg-primary" />
    </SliderTrack>
    <SliderThumb
      :aria-label="label"
      :aria-valuetext="valueText"
      class="block h-6 w-6 rounded-full border-2 bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      :class="unset ? 'border-muted-foreground/50' : 'border-primary'"
    />
  </SliderRoot>
</template>
