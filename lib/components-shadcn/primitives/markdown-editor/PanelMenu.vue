<template>
  <div role="menu" :aria-label="label">
    <template v-for="(item, i) in items" :key="item.key">
      <p
        v-if="item.group && item.group !== items[i - 1]?.group"
        class="px-2 pb-0.5 pt-1.5 text-xs font-semibold text-muted-foreground"
        role="presentation"
      >
        {{ item.group }}
      </p>
      <hr v-if="item.danger" class="my-1 border-border" />
      <button
        type="button"
        role="menuitem"
        class="flex min-h-9 w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-none disabled:opacity-60 disabled:hover:bg-transparent max-md:min-h-11"
        :class="{ 'text-destructive': item.danger }"
        :disabled="item.disabled"
        :data-test="`md-table-${item.key}`"
        @click="emit('choose', item)"
      >
        <component
          :is="item.icon"
          v-if="item.icon"
          class="h-4 w-4 shrink-0"
          aria-hidden="true"
        />
        <span class="flex-1">{{ item.label }}</span>
        <span v-if="item.hint" class="pl-4 text-muted-foreground">{{
          item.hint
        }}</span>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { TableItem } from "./table-items";

defineProps<{ items: TableItem[]; label: string }>();
const emit = defineEmits<{ choose: [item: TableItem] }>();
</script>
