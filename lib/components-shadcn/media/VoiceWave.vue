<!--
  VoiceWave — the microphone's last couple of seconds as a wave that scrolls
  in from the right: each bar is the level at one moment, so speaking draws a
  shape and silence stays a flat line. The bars follow the current text
  color; a host tints them with its own token.
-->
<template>
  <div
    class="flex items-center justify-between"
    :class="small ? 'h-3 gap-px' : 'h-8'"
    role="meter"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(level * 100)"
    :aria-label="label"
  >
    <span
      v-for="(h, i) in bars"
      :key="i"
      class="shrink-0 rounded-full bg-current motion-safe:transition-[height,opacity] motion-safe:duration-150"
      :class="small ? 'w-[2px]' : 'w-[3px]'"
      :style="{
        height: `${Math.max(MIN_BAR, h) * 100}%`,
        opacity: 0.35 + h * 0.65,
      }"
    />
  </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = withDefaults(
  defineProps<{
    /** The level now, 0 (silence) to 1. */
    level: number;
    /** What the meter reads out to, for screen readers. */
    label: string;
    /** How many moments the wave shows. */
    count?: number;
    /** Text height, for a name label (a call's video tile). */
    small?: boolean;
  }>(),
  { count: 40, small: false }
);

/** A silent bar is a dot, so the wave reads as a line, not as nothing. */
const MIN_BAR = 0.12;
const SAMPLE_MS = 70;

const bars = ref<number[]>(Array(props.count).fill(0));
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  timer = setInterval(() => {
    bars.value = [...bars.value.slice(1), Math.min(1, props.level)];
  }, SAMPLE_MS);
});
onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>
