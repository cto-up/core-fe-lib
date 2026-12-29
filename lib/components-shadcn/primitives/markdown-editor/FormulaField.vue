<template>
  <Teleport to="body">
    <span
      v-for="r in rulers"
      :key="r.name"
      class="pointer-events-none fixed z-[79] -translate-x-1/2 -translate-y-1/2 rounded bg-primary px-1 font-mono text-[11px] leading-4 text-primary-foreground"
      :style="{ top: `${r.y}px`, left: `${r.x}px` }"
      aria-hidden="true"
      data-test="md-formula-ruler"
    >
      {{ r.name }}
    </span>
    <div
      ref="box"
      data-md-panel
      class="fixed z-[80] w-72 max-w-[calc(100vw-1rem)] rounded-md border bg-popover p-1 text-sm shadow-ambient"
      :style="{ top: `${place.y}px`, left: `${place.x}px` }"
      data-test="md-formula"
    >
      <input
        ref="input"
        v-model="text"
        class="h-9 w-full rounded border bg-background px-2 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="t('editor.table.formula')"
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
        data-test="md-formula-input"
        @keydown="onKey"
        @input="clicked = null"
      />
      <p class="px-2 pt-1.5" aria-live="polite" data-test="md-formula-result">
        <span v-if="trial.problem" class="text-muted-foreground">{{
          trial.problem
        }}</span>
        <span v-else>= {{ trial.shown || "…" }}</span>
      </p>
      <p v-if="!hits.length" class="px-2 pb-1 text-xs text-muted-foreground">
        {{ t("editor.table.clickCells") }}
      </p>
      <button
        v-for="hit in hits"
        :key="hit"
        type="button"
        class="flex min-h-8 w-full gap-2 rounded px-2 py-1 text-left hover:bg-accent max-md:min-h-11"
        :data-test="`md-formula-${hit}`"
        @pointerdown.prevent
        @click="complete(hit)"
      >
        <b class="font-mono">{{ functionName(hit, look) }}</b>
        <span class="text-muted-foreground">{{
          t(`editor.table.function.${hit}`)
        }}</span>
      </button>
      <div class="flex justify-end gap-1 pt-1">
        <Button
          size="sm"
          variant="ghost"
          data-test="md-formula-text"
          @click="emit('text', text)"
        >
          {{ t("editor.table.keepText") }}
        </Button>
        <Button
          size="sm"
          :disabled="!trial.ok"
          data-test="md-formula-save"
          @click="save"
        >
          {{ t("editor.table.keep") }}
        </Button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "../../ui/button";
import {
  FUNCTIONS,
  calculate,
  cellName,
  isProblem,
  parseFormula,
  shownResult,
  type Formula,
  type Pos,
} from "../../../markdown/table-formula";
import { placed } from "../../../markdown/table-doc";
import type { NumberStyle } from "../../../markdown/table-numbers";
import type { TableAt } from "./table-edit";
import { fromLocal, functionName, problemWords, toLocal } from "./table-words";

/** A formula being written over its cell; clicking a cell adds its name. */
const props = defineProps<{
  table: TableAt;
  at: Pos;
  /** What the formula is kept with: how numbers are written, the format. */
  base: Omit<Formula, "formula">;
  /** The person's own way: French names and ";" in French. */
  look: NumberStyle;
  dom: HTMLElement;
  cellRect: (cell: Pos) => DOMRect | null;
}>();
const emit = defineEmits<{
  save: [formula: string];
  text: [text: string];
  close: [];
}>();
const { t } = useI18n();

const { grid } = props.table;
const now = grid[props.at.row]![props.at.col]!.formula;
const text = ref(
  `=${now ? toLocal(placed(now.formula, grid), props.look) : ""}`
);
const input = ref<HTMLInputElement | null>(null);
const box = ref<HTMLElement | null>(null);
const place = reactive({ x: 0, y: 0 });
// The letters and numbers that a formula names its cells by.
const rulers = ref<{ name: string; x: number; y: number }[]>([]);
// The name a click just wrote, which the next one replaces.
const clicked = ref<{ from: number; to: number; cell: Pos } | null>(null);

const formula = computed(() => fromLocal(text.value, props.look));
const trial = computed(() => {
  if (!formula.value) return { ok: false, shown: "" };
  const tree = parseFormula(formula.value);
  if (isProblem(tree))
    return {
      ok: false,
      problem:
        tree.code === "syntax"
          ? t("editor.table.unfinished")
          : problemWords(tree, grid, t),
    };
  const f: Formula = { ...props.base, formula: formula.value };
  const { row, col } = props.at;
  const tried = grid.map((cells, r) =>
    r === row
      ? cells.map((c, i) => (i === col ? { ...c, text: "", formula: f } : c))
      : cells
  );
  const result = calculate(tried)[row]![col]!;
  return result.problem
    ? { ok: true, problem: problemWords(result.problem, grid, t) }
    : { ok: true, shown: shownResult(result, f) };
});

const wordBefore = () => {
  const at = input.value?.selectionStart ?? text.value.length;
  return /[A-Za-z]+$/.exec(text.value.slice(0, at))?.[0] ?? "";
};
const hits = computed(() => {
  void text.value;
  const word = wordBefore().toUpperCase();
  if (!word) return [];
  return Object.keys(FUNCTIONS)
    .filter(
      (n) => n.startsWith(word) || functionName(n, props.look).startsWith(word)
    )
    .slice(0, 5);
});

function write(words: string, from: number, to: number) {
  text.value = text.value.slice(0, from) + words + text.value.slice(to);
  void nextTick(() => {
    input.value?.focus();
    input.value?.setSelectionRange(from + words.length, from + words.length);
  });
}
function complete(name: string) {
  const at = input.value?.selectionStart ?? text.value.length;
  write(`${functionName(name, props.look)}(`, at - wordBefore().length, at);
}

function put() {
  const rect = props.cellRect(props.at);
  const top = props.cellRect({ row: 0, col: 0 });
  rulers.value = top
    ? [
        ...grid[0]!.map((_, col) => {
          const r = props.cellRect({ row: 0, col });
          return {
            name: cellName({ row: 0, col }).replace(/\d+/, ""),
            x: r ? (r.left + r.right) / 2 : -99,
            y: top.top - 9,
          };
        }),
        ...grid.map((_, row) => {
          const r = props.cellRect({ row, col: 0 });
          return {
            name: String(row + 1),
            x: top.left - 9,
            y: r ? (r.top + r.bottom) / 2 : -99,
          };
        }),
      ]
    : [];
  if (!rect) return;
  const h = box.value?.offsetHeight ?? 0;
  place.x = Math.max(
    8,
    Math.min(rect.left, window.innerWidth - (box.value?.offsetWidth ?? 288) - 8)
  );
  // Under its cell, so that the cells it counts stay in view.
  place.y = Math.max(
    8,
    Math.min(
      rect.bottom + 2,
      (window.visualViewport?.height ?? window.innerHeight) - h - 8
    )
  );
}

function save() {
  // A bracket left open is closed, as people expect.
  if (trial.value.ok) emit("save", formula.value);
}
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    emit("close");
  } else if (e.key === "Enter") {
    e.preventDefault();
    const open =
      (text.value.match(/\(/g)?.length ?? 0) -
      (text.value.match(/\)/g)?.length ?? 0);
    if (!trial.value.ok && open > 0) text.value += ")".repeat(open);
    save();
  } else if (e.key === "Tab" && hits.value.length) {
    e.preventDefault();
    complete(hits.value[0]!);
  } else if (e.key === "Backspace" && text.value.length <= 1) {
    e.preventDefault();
    emit("close");
  }
}

// ---- cells chosen by a click, a touch or a drag
let from: Pos | null = null;
function cellOf(e: Event): Pos | null {
  const point = e as PointerEvent;
  const el = (document.elementFromPoint(point.clientX, point.clientY) ??
    e.target) as Element;
  const cell = el.closest<HTMLTableCellElement>("td, th");
  const row = cell?.parentElement as HTMLTableRowElement | undefined;
  if (!cell || !row || !props.dom.contains(cell)) return null;
  return { row: row.rowIndex, col: cell.cellIndex };
}
function name(cell: Pos) {
  const input_ = input.value!;
  const last = clicked.value;
  const [a, b] = last
    ? [last.from, last.to]
    : [
        input_.selectionStart ?? text.value.length,
        input_.selectionEnd ?? text.value.length,
      ];
  const words =
    from && (from.row !== cell.row || from.col !== cell.col)
      ? `${cellName(from)}:${cellName(cell)}`
      : cellName(cell);
  write(words, a, b);
  clicked.value = { from: a, to: a + words.length, cell };
}
const inside = (e: Event) => box.value?.contains(e.target as Node);
function down(e: PointerEvent) {
  if (inside(e)) return;
  const cell = cellOf(e);
  if (!cell) return void emit("close");
  e.preventDefault();
  e.stopPropagation();
  // A second cell without a sign between takes the place of the first.
  if (clicked.value && !/[A-Z\d]$/i.test(text.value.slice(0, clicked.value.to)))
    clicked.value = null;
  from = cell;
  name(cell);
}
function move(e: PointerEvent) {
  if (!from) return;
  const cell = cellOf(e);
  const last = clicked.value?.cell;
  if (cell && (cell.row !== last?.row || cell.col !== last?.col)) name(cell);
}
const up = () => (from = null);
// The mouse events that follow would move the caret and take the focus.
const hold = (e: Event) => {
  if (inside(e) || !props.dom.contains(e.target as Node)) return;
  e.preventDefault();
  e.stopPropagation();
};
const HELD = ["mousedown", "mouseup", "click", "touchstart"] as const;

onMounted(async () => {
  document.addEventListener("pointerdown", down, true);
  document.addEventListener("pointermove", move, true);
  document.addEventListener("pointerup", up, true);
  HELD.forEach((n) =>
    document.addEventListener(n, hold, { capture: true, passive: false })
  );
  window.addEventListener("scroll", put, true);
  await nextTick();
  put();
  input.value?.focus({ preventScroll: true });
  input.value?.setSelectionRange(text.value.length, text.value.length);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", down, true);
  document.removeEventListener("pointermove", move, true);
  document.removeEventListener("pointerup", up, true);
  HELD.forEach((n) => document.removeEventListener(n, hold, true));
  window.removeEventListener("scroll", put, true);
});
</script>
