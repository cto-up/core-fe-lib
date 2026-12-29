<template>
  <form class="space-y-3 p-2" data-test="md-column-form" @submit.prevent="save">
    <p class="font-semibold">{{ t("editor.table.fromColumns") }}</p>
    <div class="flex flex-wrap items-center gap-2">
      <template v-for="side in ['left', 'right'] as const" :key="side">
        <span class="flex items-center gap-1">
          <select
            v-model="picked[side]"
            class="h-9 max-w-40 rounded-md border bg-background px-2 max-md:h-11"
            :aria-label="t(`editor.table.${side}Side`)"
            :data-test="`md-column-${side}`"
          >
            <option v-for="c in columns" :key="c.col" :value="String(c.col)">
              {{ c.name }}
            </option>
            <option value="number">{{ t("editor.table.aNumber") }}</option>
          </select>
          <input
            v-if="picked[side] === 'number'"
            v-model="typed[side]"
            inputmode="decimal"
            class="h-9 w-24 rounded-md border bg-background px-2 max-md:h-11"
            :aria-label="t('editor.table.aNumber')"
            :data-test="`md-column-${side}-number`"
          />
        </span>
        <select
          v-if="side === 'left'"
          v-model="op"
          class="h-9 rounded-md border bg-background px-2 max-md:h-11"
          :aria-label="t('editor.table.sign')"
          data-test="md-column-op"
        >
          <option v-for="o in OPS" :key="o" :value="o">
            {{ SIGNS[o] ?? t("editor.table.percentOf") }}
          </option>
        </select>
      </template>
    </div>
    <label class="block">
      <span class="mb-1 block text-muted-foreground">{{
        t("editor.table.columnName")
      }}</span>
      <input
        v-model="name"
        maxlength="200"
        class="h-9 w-full rounded-md border bg-background px-2 max-md:h-11"
        data-test="md-column-name"
      />
    </label>
    <p
      class="min-h-5 text-muted-foreground"
      aria-live="polite"
      data-test="md-column-preview"
    >
      {{ preview }}
    </p>
    <div class="flex justify-end gap-2">
      <Button type="button" size="sm" variant="ghost" @click="emit('close')">
        {{ t("editor.table.cancel") }}
      </Button>
      <Button
        type="submit"
        size="sm"
        :disabled="!spec"
        data-test="md-column-save"
      >
        {{ at ? t("editor.table.changeColumn") : t("editor.table.addColumn") }}
      </Button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "../../ui/button";
import {
  shownResult,
  type Cell,
  type Pos,
} from "../../../markdown/table-formula";
import {
  readNumber,
  writeNumber,
  type NumberStyle,
} from "../../../markdown/table-numbers";
import {
  numbersIn,
  previewColumn,
  specOf,
  type ColumnOp,
  type ColumnSpec,
  type Side,
  type TableAt,
} from "./table-edit";
import { columnName, problemWords } from "./table-words";

/** A column made from two others, or from one and a number. */
const props = defineProps<{ table: TableAt; lang: NumberStyle; at?: Pos }>();
const emit = defineEmits<{
  close: [];
  save: [spec: ColumnSpec, name: string];
}>();
const { t } = useI18n();

const OPS: ColumnOp[] = ["+", "-", "*", "/", "%"];
const SIGNS: Partial<Record<ColumnOp, string>> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

const grid = props.table.grid;
const now =
  props.at &&
  specOf(
    grid[props.at.row]![props.at.col]!.formula!.formula,
    props.at.row,
    grid
  );
const columns = grid[0]!
  .map((_, col) => ({ col, name: columnName(grid, col, t) }))
  .filter(
    ({ col }) =>
      col !== props.at?.col &&
      (numbersIn(props.table, col, props.lang) > 0 ||
        [now?.left, now?.right].some((s) => s && "col" in s && s.col === col))
  );
const start = (side: Side | undefined, i: number) =>
  side
    ? "col" in side
      ? String(side.col)
      : "number"
    : columns[i]
      ? String(columns[i]!.col)
      : "number";
const picked = reactive({
  left: start(now?.left, 0),
  right: start(now?.right, 1),
});
const number = (side?: Side) =>
  side && "value" in side ? writeNumber(side.value, props.lang) : "";
const typed = reactive({ left: number(now?.left), right: number(now?.right) });
const op = ref<ColumnOp>(now?.op ?? "*");
const name = ref(
  props.at ? grid[0]![props.at.col]!.text : t("editor.table.amount")
);

const sideOf = (side: "left" | "right"): Side | null => {
  if (picked[side] !== "number") return { col: Number(picked[side]) };
  const read = readNumber(typed[side], props.lang);
  return read.kind === "number" ? { value: read.value } : null;
};
const spec = computed<ColumnSpec | null>(() => {
  const [left, right] = [sideOf("left"), sideOf("right")];
  return left && right ? { left, op: op.value, right } : null;
});
const preview = computed(() => {
  if (!spec.value) return "";
  const got = previewColumn(spec.value, grid, props.lang);
  if (!got) return "";
  const words = (s: Side, cell: Cell | undefined) =>
    "value" in s
      ? writeNumber(s.value, props.lang)
      : cell?.formula
        ? columnName(grid, s.col, t)
        : cell?.text.trim() || "…";
  const of = (s: Side) =>
    words(s, "col" in s ? grid[got.row]![s.col] : undefined);
  const { left, right } = spec.value;
  const sign = SIGNS[op.value] ?? t("editor.table.percentOf");
  if (got.result.problem) return problemWords(got.result.problem, grid, t);
  return `${of(left)} ${sign} ${of(right)} = ${shownResult(got.result, got.formula) || "…"}`;
});
const save = () => spec.value && emit("save", spec.value, name.value.trim());
</script>
