<template>
  <TextLimit
    v-if="limits.maxLength !== undefined && typeof value === 'string'"
    :text="value"
    :max="limits.maxLength"
  />
  <p
    v-else-if="rule"
    class="text-xs"
    :class="
      withinLimits(limits, value) ? 'text-muted-foreground' : 'text-error'
    "
  >
    {{ rule }}
  </p>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { type SchemaLimits, withinLimits } from "./schemaLimits";
import TextLimit from "./TextLimit.vue";

// What a schema asks of one value, in red once the value breaks it.
const props = defineProps<{
  schema: Record<string, unknown>;
  value?: unknown;
}>();
const { t, n } = useI18n();

const limits = computed(() => props.schema as SchemaLimits);
const rule = computed(() => {
  const { minimum: min, maximum: max, maxItems } = limits.value;
  if (min !== undefined && max !== undefined)
    return t("common.limits.range", { min: n(min), max: n(max) });
  if (min !== undefined) return t("common.limits.atLeast", { min: n(min) });
  if (max !== undefined) return t("common.limits.atMost", { max: n(max) });
  if (maxItems !== undefined)
    return t("common.limits.items", { n: n(maxItems) }, maxItems);
  return "";
});
</script>
