<!--
  LevelMeter — the microphone's live level, from a recorder's `level`
  (0, silence, to 1, clipping). The fill follows the current text color, so
  each app tints it with its own token (text-[var(--ai-solid)],
  text-primary, …) and sizes the track with its own width class.
-->
<template>
  <span
    class="block h-1.5 overflow-hidden rounded-full bg-background"
    role="meter"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="Math.round(level * 100)"
    :aria-label="label"
    :data-test="testId"
  >
    <span
      class="block h-full bg-current transition-[width] duration-100"
      :style="{ width: `${Math.round(level * 100)}%` }"
    />
  </span>
</template>

<script lang="ts" setup>
defineProps<{
  /** The recorder's level, 0 (silence) to 1 (clipping). */
  level: number;
  /** What the meter reads out to, for screen readers. */
  label: string;
  /** The host's own test hook, when it needs to find the meter. */
  testId?: string;
}>();
</script>
