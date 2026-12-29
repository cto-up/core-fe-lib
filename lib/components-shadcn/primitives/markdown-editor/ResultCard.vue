<template>
  <div
    class="space-y-2 p-2"
    data-test="md-result-card"
    role="group"
    :aria-label="t('editor.table.calculated')"
  >
    <p v-if="typed" class="text-muted-foreground" data-test="md-result-typed">
      {{ t("editor.table.isCalculated") }}
    </p>
    <p class="font-medium" data-test="md-result-words">{{ words }}</p>
    <p v-if="title" class="text-muted-foreground">{{ title }}</p>
    <div v-if="actions.length" class="flex flex-wrap gap-1">
      <Button
        v-for="(a, i) in actions"
        :key="a.key"
        size="sm"
        :variant="i === 0 && problem ? 'default' : 'outline'"
        class="max-md:h-11"
        :data-test="`md-result-${a.key}`"
        @click="a.run"
      >
        {{ a.label }}
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Button } from "../../ui/button";
import type { TableItem } from "./table-items";

/** Where a result comes from, in words, and what can be done with it. */
defineProps<{
  words: string;
  title?: string;
  typed?: boolean;
  problem?: boolean;
  actions: TableItem[];
}>();
const { t } = useI18n();
</script>
