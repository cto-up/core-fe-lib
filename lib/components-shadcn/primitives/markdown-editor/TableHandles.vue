<template>
  <div v-if="hover" class="contents" data-test="md-table-handles">
    <button
      v-if="grip.row"
      type="button"
      class="absolute z-20 flex h-6 w-4 cursor-grab items-center justify-center rounded border bg-background text-muted-foreground shadow-sm hover:text-foreground"
      :style="grip.row"
      :aria-label="t('editor.table.thisRow')"
      :title="t('editor.table.dragRow')"
      data-test="md-row-handle"
      @pointerdown="start('row', $event)"
      @mousedown.prevent
    >
      <GripVertical class="h-3 w-3" aria-hidden="true" />
    </button>
    <button
      v-if="grip.column"
      type="button"
      class="absolute z-20 flex h-4 w-6 cursor-grab items-center justify-center rounded border bg-background text-muted-foreground shadow-sm hover:text-foreground"
      :style="grip.column"
      :aria-label="t('editor.table.column', { n: hover.col + 1 })"
      :title="t('editor.table.dragColumn')"
      data-test="md-column-handle"
      @pointerdown="start('column', $event)"
      @mousedown.prevent
    >
      <GripHorizontal class="h-3 w-3" aria-hidden="true" />
    </button>
    <button
      v-for="add in adds"
      :key="add.key"
      type="button"
      class="absolute z-20 grid h-4 w-4 place-items-center rounded-full border bg-background text-muted-foreground shadow-sm hover:bg-primary hover:text-primary-foreground"
      :style="add.style"
      :aria-label="add.label"
      :title="add.label"
      :data-test="`md-${add.key}`"
      @mousedown.prevent
      @click="add.run"
    >
      <Plus class="h-3 w-3" aria-hidden="true" />
    </button>
  </div>
  <div
    v-if="drop"
    class="pointer-events-none absolute z-20 bg-primary"
    :style="drop.style"
    data-test="md-table-drop"
  />
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue";
import { useI18n } from "vue-i18n";
import type { Editor } from "@tiptap/core";
import { GripHorizontal, GripVertical, Plus } from "lucide-vue-next";
import { firstTotalRow, type Pos } from "../../../markdown/table-formula";
import { cellPos, mayMoveRow, type TableAt } from "./table-edit";

/** Handles on the row and the column under the pointer, and + where one can
 * be added. Everything here is also under More, for the keyboard. */
const props = defineProps<{
  editor: Editor;
  table: TableAt;
  root: HTMLElement;
  frame: number;
}>();
const emit = defineEmits<{
  addRow: [at: number];
  addColumn: [at: number];
  moveRow: [from: number, to: number];
  moveColumn: [from: number, to: number];
  menu: [axis: "row" | "column", index: number, el: HTMLElement];
}>();
const { t } = useI18n();
const hover = shallowRef<(Pos & { x: number; y: number }) | null>(null);
const drop = shallowRef<{ to: number; style: Record<string, string> } | null>(
  null
);
const dragging = ref(false);

const px = (n: number) => `${Math.round(n)}px`;
const rectOf = (cell: Pos) => {
  if (!props.table.grid[cell.row]?.[cell.col]) return null;
  const el = props.editor.view.nodeDOM(
    cellPos(props.table.node, props.table.pos, cell)
  );
  return el instanceof HTMLElement ? el.getBoundingClientRect() : null;
};
const tableEl = () => {
  const el = props.editor.view.nodeDOM(
    cellPos(props.table.node, props.table.pos, { row: 0, col: 0 })
  );
  return el instanceof HTMLElement ? el.closest("table") : null;
};

const near = 24;
function track(e: MouseEvent) {
  if (dragging.value) return;
  const el = tableEl();
  if (
    !el ||
    (e.target as Element).closest?.(
      "[data-test^='md-row-'],[data-test^='md-column-'],[data-test^='md-add-']"
    )
  )
    return;
  const box = el.getBoundingClientRect();
  const { clientX: x, clientY: y } = e;
  if (
    x < box.left - near ||
    x > box.right + near ||
    y < box.top - near ||
    y > box.bottom + near
  ) {
    hover.value = null;
    return;
  }
  const { grid } = props.table;
  const row = grid.findIndex(
    (_, r) => (rectOf({ row: r, col: 0 })?.bottom ?? 0) >= y
  );
  const col = grid[0]!.findIndex(
    (_, c) => (rectOf({ row: 0, col: c })?.right ?? 0) >= x
  );
  hover.value = {
    row: row < 0 ? grid.length - 1 : row,
    col: col < 0 ? grid[0]!.length - 1 : col,
    x,
    y,
  };
}

const spots = computed(() => {
  void props.frame;
  const now = hover.value;
  const el = now && tableEl();
  const cell = now && rectOf({ row: now.row, col: 0 });
  const head = now && rectOf({ row: 0, col: now.col });
  if (!now || !el || !cell || !head) return null;
  const root = props.root.getBoundingClientRect();
  const box = el.getBoundingClientRect();
  const last = rectOf({ row: props.table.grid.length - 1, col: 0 })!;
  const end = rectOf({ row: 0, col: props.table.grid[0]!.length - 1 })!;
  return {
    now,
    root,
    box,
    cell,
    head,
    bottom: last.bottom,
    right: Math.min(end.right, box.right),
  };
});
const grip = computed(() => {
  const s = spots.value;
  if (!s) return {};
  return {
    row:
      s.now.row > 0
        ? {
            left: px(s.box.left - s.root.left - 8),
            top: px((s.cell.top + s.cell.bottom) / 2 - s.root.top - 12),
          }
        : undefined,
    column:
      s.head.right > s.box.left + 12 && s.head.left < s.box.right - 12
        ? {
            top: px(s.box.top - s.root.top - 8),
            left: px((s.head.left + s.head.right) / 2 - s.root.left - 12),
          }
        : undefined,
  };
});
const adds = computed(() => {
  const s = spots.value;
  if (!s) return [];
  const { now, root, box } = s;
  const out: {
    key: string;
    label: string;
    style: Record<string, string>;
    run: () => void;
  }[] = [];
  const total = firstTotalRow(props.table.grid);
  // The nearest edge of the row, and of the column, under the pointer.
  const above = now.y - s.cell.top < s.cell.bottom - now.y;
  const row = above ? now.row : now.row + 1;
  if (row > 0 && row <= total)
    out.push({
      key: "add-row-here",
      label: t("editor.table.addRowHere"),
      style: {
        left: px(box.left - root.left + 12),
        top: px((above ? s.cell.top : s.cell.bottom) - root.top - 8),
      },
      run: () => emit("addRow", row),
    });
  const before = now.x - s.head.left < s.head.right - now.x;
  const x = before ? s.head.left : s.head.right;
  if (x >= box.left - 1 && x <= box.right + 1)
    out.push({
      key: "add-column-here",
      label: t("editor.table.addColumnHere"),
      style: { left: px(x - root.left - 8), top: px(box.top - root.top - 8) },
      run: () => emit("addColumn", before ? now.col : now.col + 1),
    });
  return out;
});

let from: {
  axis: "row" | "column";
  index: number;
  x: number;
  y: number;
  el: HTMLElement;
} | null = null;
function start(axis: "row" | "column", e: PointerEvent) {
  if (e.button || !hover.value) return;
  from = {
    axis,
    index: axis === "row" ? hover.value.row : hover.value.col,
    x: e.clientX,
    y: e.clientY,
    el: e.currentTarget as HTMLElement,
  };
  document.addEventListener("pointermove", move);
  document.addEventListener("pointerup", end, { once: true });
  document.addEventListener("keydown", cancel, true);
}
function move(e: PointerEvent) {
  if (!from) return;
  if (!dragging.value && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 5)
    return;
  dragging.value = true;
  e.preventDefault();
  const el = tableEl();
  if (!el) return;
  const root = props.root.getBoundingClientRect();
  const box = el.getBoundingClientRect();
  const { grid } = props.table;
  const rows = from.axis === "row";
  const count = rows ? grid.length : grid[0]!.length;
  let to = -1;
  for (let i = 0; i < count; i++) {
    const r = rectOf(rows ? { row: i, col: 0 } : { row: 0, col: i });
    if (r && (rows ? e.clientY <= r.bottom : e.clientX <= r.right)) {
      to = i;
      break;
    }
  }
  if (to < 0) to = count - 1;
  const may = rows ? mayMoveRow(grid, from.index, to) : to !== from.index;
  const r = rectOf(rows ? { row: to, col: 0 } : { row: 0, col: to });
  if (!may || !r) {
    drop.value = null;
    return;
  }
  const after = to > from.index;
  drop.value = {
    to,
    style: rows
      ? {
          left: px(box.left - root.left),
          width: px(box.width),
          height: "3px",
          top: px((after ? r.bottom : r.top) - root.top - 1),
        }
      : {
          top: px(box.top - root.top),
          height: px(box.height),
          width: "3px",
          left: px((after ? r.right : r.left) - root.left - 1),
        },
  };
}
function stop() {
  document.removeEventListener("pointermove", move);
  document.removeEventListener("pointerup", end);
  document.removeEventListener("keydown", cancel, true);
  from = null;
  drop.value = null;
  dragging.value = false;
}
function end() {
  const was = from;
  const to = drop.value?.to;
  const dragged = dragging.value;
  stop();
  if (!was) return;
  if (!dragged) emit("menu", was.axis, was.index, was.el);
  else if (to === undefined) return;
  else if (was.axis === "row") emit("moveRow", was.index, to);
  else emit("moveColumn", was.index, to);
}
function cancel(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  e.preventDefault();
  stop();
}

watch(
  () => props.table.pos,
  () => (hover.value = null)
);
onMounted(() => document.addEventListener("mousemove", track));
onBeforeUnmount(() => {
  document.removeEventListener("mousemove", track);
  stop();
});
</script>
