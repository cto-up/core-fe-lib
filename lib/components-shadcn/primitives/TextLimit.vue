<template>
  <p
    v-if="size > max * 0.8"
    class="text-right text-xs tabular-nums"
    :class="size > max ? 'text-error' : 'text-muted-foreground'"
    role="status"
    data-testid="text-limit"
  >
    {{
      size > max
        ? t("common.limits.over", { n: n(size - max), max: n(max) }, size - max)
        : t("common.limits.left", { n: n(max - size) }, max - size)
    }}
  </p>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";

// How much of a text's limit is left, once it gets near. The field keeps what
// was typed: nothing is cut. Counted in characters, as the server does.
const props = defineProps<{ text?: string | null; max: number }>();
const { t, n } = useI18n();
const size = computed(() => [...(props.text ?? "")].length);
</script>
