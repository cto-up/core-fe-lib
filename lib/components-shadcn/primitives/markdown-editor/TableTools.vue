<template>
  <template v-if="table && shown">
    <div
      ref="bar"
      class="absolute z-20 flex items-center gap-0.5 rounded-md border bg-background/95 p-0.5 shadow-ambient backdrop-blur max-md:hidden"
      :style="{ top: `${spot.bar.top}px`, left: `${spot.bar.left}px` }"
      role="toolbar"
      :aria-label="t('editor.table.label')"
      data-test="md-table-bar"
      @keydown="onBarKey"
    >
      <Button
        v-for="g in barGroups"
        :key="g.key"
        size="sm"
        variant="ghost"
        class="h-7 gap-1 px-2 text-xs"
        aria-haspopup="menu"
        :aria-expanded="panel?.kind === 'menu' && panel.group === g.key"
        :data-test="`md-table-${g.key}`"
        @mousedown.prevent
        @click="openMenu(g.key, $event)"
      >
        <component :is="g.icon" class="h-4 w-4" aria-hidden="true" />
        {{ g.label }}
        <ChevronDown class="h-3 w-3 opacity-60" aria-hidden="true" />
      </Button>
    </div>
    <button
      v-for="hint in hints"
      :key="hint.col"
      type="button"
      class="absolute z-10 whitespace-nowrap rounded px-1.5 py-0.5 text-xs text-muted-foreground opacity-70 hover:bg-accent hover:opacity-100 focus-visible:opacity-100 max-md:py-2"
      :style="{ top: `${spot.bottom}px`, left: `${hint.left}px` }"
      data-test="md-table-total-hint"
      @mousedown.prevent
      @click="total(hint.col, 'sum')"
    >
      + {{ t("editor.table.total.sum") }}
    </button>
    <div
      v-if="says"
      class="absolute z-20 flex max-w-full flex-wrap items-center gap-2 rounded-md border bg-popover px-3 py-2 text-sm shadow-ambient"
      :style="{
        top: `${spot.bottom + (hints.length ? 28 : 4)}px`,
        left: `${spot.bar.left}px`,
      }"
      role="status"
      data-test="md-table-notice"
    >
      <span>{{ says.text }}</span>
      <Button
        v-if="says.action"
        size="sm"
        variant="outline"
        data-test="md-table-notice-action"
        @mousedown.prevent
        @click="says.action.run()"
      >
        {{ says.action.label }}
      </Button>
      <button
        v-if="notice"
        type="button"
        class="rounded p-1 text-muted-foreground hover:bg-accent"
        :aria-label="t('editor.table.close')"
        @mousedown.prevent
        @click="notice = null"
      >
        <X class="h-4 w-4" />
      </button>
    </div>
    <TableHandles
      v-if="!phone"
      :editor="editor"
      :table="table"
      :root="root"
      :frame="frame"
      @add-row="(at) => run((e) => addRow(e, at))"
      @add-column="(at) => run((e) => e.insertColumn(at))"
      @move-row="(from, to) => run((e) => moveRow(e, from, to))"
      @move-column="(from, to) => run((e) => moveColumn(e, from, to))"
      @menu="openHandle"
    />
  </template>
  <template v-if="table && panel">
    <FormulaField
      v-if="panel.kind === 'field'"
      :key="`${panel.at.row}-${panel.at.col}`"
      :table="panel.table"
      :at="panel.at"
      :base="panel.base"
      :look="person"
      :dom="editor.view.dom as HTMLElement"
      :cell-rect="rectOf"
      @save="saveFormula"
      @text="keepText"
      @close="close(true)"
    />
    <FloatPanel
      v-else
      :key="panelKey ?? undefined"
      :anchor="anchor"
      :grab="panel.kind !== 'card' || !!panel.byKey"
      @close="close"
    >
      <PanelMenu
        v-if="
          panel.kind === 'menu' ||
          panel.kind === 'sheet' ||
          panel.kind === 'handle'
        "
        :items="menuItems"
        :label="t('editor.table.label')"
        @choose="choose"
      />
      <form
        v-else-if="panel.kind === 'amount'"
        class="space-y-2 p-2"
        data-test="md-table-amount"
        @submit.prevent="left"
      >
        <label class="block">
          <span class="mb-1 block">{{ t("editor.table.leftOf") }}</span>
          <input
            v-model="amount"
            inputmode="decimal"
            class="h-9 w-full rounded-md border bg-background px-2 max-md:h-11"
            data-test="md-table-amount-input"
          />
        </label>
        <Button type="submit" size="sm" :disabled="amountValue === null">
          {{ t("editor.table.add") }}
        </Button>
      </form>
      <div
        v-else-if="panel.kind === 'ask'"
        class="space-y-2 p-2"
        data-test="md-table-ask"
      >
        <p>{{ t("editor.table.ask", { text: panel.text }) }}</p>
        <div class="flex flex-wrap gap-1">
          <Button
            v-for="o in panel.options"
            :key="o.lang"
            size="sm"
            variant="outline"
            class="max-md:h-11"
            :data-test="`md-table-ask-${o.lang}`"
            @click="answer(o.lang)"
          >
            {{ o.words }}
          </Button>
        </div>
      </div>
      <CalculatedColumn
        v-else-if="panel.kind === 'column'"
        :table="table"
        :lang="panel.lang"
        :at="panel.at"
        @close="close(true)"
        @save="saveColumn"
      />
      <ResultCard
        v-else-if="panel.kind === 'card' && card"
        v-bind="card"
        :typed="panel.typed"
      />
    </FloatPanel>
  </template>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from "vue";
import { useI18n } from "vue-i18n";
import { useMediaQuery } from "@vueuse/core";
import type { Editor } from "@tiptap/core";
import {
  ArrowDown,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BetweenHorizontalEnd,
  BetweenHorizontalStart,
  BetweenVerticalEnd,
  BetweenVerticalStart,
  Calculator,
  ChevronDown,
  Columns3,
  Copy,
  Ellipsis,
  Hash,
  Rows3,
  Sigma,
  Trash2,
  X,
} from "lucide-vue-next";
import { Button } from "../../ui/button";
import { fromMarkdown } from "../../../markdown";
import { gridOfTable } from "../../../markdown/table-doc";
import {
  MAX_FORMULAS,
  firstTotalRow,
  shownResult,
  type Cell,
  type Formula,
  type FormulaProblem,
  type Pos,
} from "../../../markdown/table-formula";
import {
  CURRENCIES,
  MAX_DECIMALS,
  readNumber,
  readOtherway,
  unclearNumber,
  writeNumber,
  type NumberFormat,
  type NumberStyle,
} from "../../../markdown/table-numbers";
import CalculatedColumn from "./CalculatedColumn.vue";
import FloatPanel from "./FloatPanel.vue";
import FormulaField from "./FormulaField.vue";
import PanelMenu from "./PanelMenu.vue";
import ResultCard from "./ResultCard.vue";
import TableHandles from "./TableHandles.vue";
import { formulaAt, outlineCells, placesOf } from "./formula";
import { sortKind, sortRows } from "./sort";
import {
  TOTALS,
  addColumn,
  addLeft,
  addRow,
  addRowTotals,
  addTitles,
  addTotal,
  bodyRows,
  cellPos,
  changeColumn,
  columnFormat,
  copyColumn,
  copyRow,
  countFormulas,
  editTable,
  mayMoveRow,
  moveColumn,
  moveRow,
  numbersIn,
  previewTotal,
  setFormat,
  setStyle,
  specOf,
  tableIn,
  tableStyle,
  textsOf,
  type ColumnSpec,
  type TableAt,
  type TableEdit,
  type TotalKind,
} from "./table-edit";
import type {
  TableAction,
  TableGroup,
  TableItem,
  TableStarter,
} from "./table-items";
import { columnName, explain, problemWords } from "./table-words";

/** What a person does with the table the caret is in: its bar, and the panels
 * that it and a click on a result open (office ADR 124). */
const props = defineProps<{
  editor: Editor;
  root: HTMLElement;
  actions: TableAction[];
  starters: TableStarter[];
}>();
const { t, locale } = useI18n();
const phone = useMediaQuery("(max-width: 767px)");
const person = computed<NumberStyle>(() =>
  /^fr/.test(locale.value) ? "fr" : "en"
);

type Panel =
  | { kind: "menu"; group: TableGroup["key"]; el?: HTMLElement }
  | { kind: "sheet" }
  | { kind: "handle"; axis: "row" | "column"; el: HTMLElement }
  | { kind: "amount"; col: number }
  | {
      kind: "ask";
      text: string;
      options: { lang: NumberStyle; words: string }[];
    }
  | { kind: "column"; lang: NumberStyle; at?: Pos }
  | {
      kind: "card";
      typed?: boolean;
      byKey?: boolean;
      problem?: FormulaProblem;
      from?: Pos;
    }
  | { kind: "field"; at: Pos; table: TableAt; base: Omit<Formula, "formula"> };

const table = shallowRef<TableAt | null>(null);
const panel = shallowRef<Panel | null>(null);
const notice = shallowRef<{
  text: string;
  action?: { label: string; run: () => void };
} | null>(null);
const active = ref(false);
const frame = ref(0);
const bar = ref<HTMLElement | null>(null);
const spot = reactive({
  bar: { top: 0, left: 0 },
  bottom: 0,
  width: 0,
  lefts: [] as number[],
});
const shown = computed(() => active.value || !!panel.value);
const panelKey = computed(() => {
  const p = panel.value;
  return (
    p &&
    `${p.kind}-${"group" in p ? p.group : ""}-${"problem" in p && p.problem ? "at" : ""}`
  );
});

// ---- where things are

const cellEl = (cell: Pos) => {
  const now = table.value;
  if (!now?.grid[cell.row]?.[cell.col]) return null;
  const el = props.editor.view.nodeDOM(cellPos(now.node, now.pos, cell));
  return el instanceof HTMLElement ? el : null;
};
const rectOf = (cell: Pos) => cellEl(cell)?.getBoundingClientRect() ?? null;
const at = (p: Panel | null): Pos =>
  p && "at" in p && p.at ? p.at : (table.value ?? { row: 0, col: 0 });

function clipTop(el: HTMLElement): number {
  let top = 0;
  for (let e = el.parentElement; e; e = e.parentElement)
    if (/auto|scroll|hidden/.test(getComputedStyle(e).overflowY))
      top = Math.max(top, e.getBoundingClientRect().top);
  return top;
}
function place() {
  const now = table.value;
  const first = now && rectOf({ row: 0, col: 0 });
  const tableEl = now && cellEl({ row: 0, col: 0 })?.closest("table");
  if (!now || !first || !tableEl) return;
  const root = props.root.getBoundingClientRect();
  const box = tableEl.getBoundingClientRect();
  const bottom =
    rectOf({ row: now.grid.length - 1, col: 0 })?.bottom ?? box.bottom;
  const h = (bar.value?.offsetHeight || 34) + 4;
  const least = clipTop(props.root) + 4;
  let top = box.top - h;
  if (top < least) {
    top = Math.min(least, bottom - h);
    // In view, and never over the row being written.
    const row = rectOf({ row: now.row, col: 0 });
    if (row && row.top < top + h && row.bottom > top) top = row.bottom + 4;
  }
  const w = bar.value?.offsetWidth ?? 0;
  spot.bar = {
    top: top - root.top,
    left: Math.max(0, Math.min(box.left - root.left, root.width - w)),
  };
  spot.width = root.width;
  spot.bottom = bottom - root.top + 3;
  spot.lefts = now.grid[0]!.map((_, col) => {
    const r = rectOf({ row: 0, col });
    return r && r.right > box.left + 8 && r.left < box.right - 8
      ? r.left - root.left
      : -1;
  });
  frame.value++;
}

function refresh() {
  const next = tableIn(props.editor.state);
  if (next && table.value && next.pos !== table.value.pos) notice.value = null;
  if (!next) {
    notice.value = null;
    panel.value = null;
  }
  table.value = next;
  if (next) void nextTick(place);
}
let waiting = 0;
const onMove = () => {
  if (table.value && !waiting)
    waiting = requestAnimationFrame(() => {
      waiting = 0;
      place();
    });
};
const onFocusIn = (e: FocusEvent) => {
  const el = e.target as Element;
  active.value = props.root.contains(el) || !!el.closest?.("[data-md-panel]");
};
const onFocusOut = (e: FocusEvent) => {
  if (!e.relatedTarget && !panel.value) active.value = false;
};

const anchor = (): DOMRect | null => {
  const p = panel.value;
  if (p && "el" in p && p.el?.isConnected) return p.el.getBoundingClientRect();
  if (p?.kind === "amount")
    return rectOf({ row: table.value?.row ?? 0, col: p.col });
  return rectOf(
    p?.kind === "card" && p.problem?.cells[0] ? p.problem.cells[0] : at(p)
  );
};

// ---- panels

function close(byKey = false) {
  if (!panel.value) return;
  panel.value = null;
  pending = null;
  outlineCells(props.editor.view, []);
  if (byKey || phone.value) props.editor.view.focus();
}
function openMenu(group: TableGroup["key"], e?: Event) {
  if (panel.value?.kind === "menu" && panel.value.group === group)
    return close(true);
  panel.value = {
    kind: "menu",
    group,
    ...(e ? { el: e.currentTarget as HTMLElement } : {}),
  };
}
function openHandle(axis: "row" | "column", index: number, el: HTMLElement) {
  caretTo(axis === "row" ? { row: index, col: 0 } : { row: 0, col: index });
  panel.value = { kind: "handle", axis, el };
}
function choose(item: TableItem) {
  const before = panel.value;
  item.run();
  if (panel.value === before) close(true);
}
function onBarKey(e: KeyboardEvent) {
  const to = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (e.key === "Escape") props.editor.view.focus();
  if (!to || !bar.value) return;
  e.preventDefault();
  const list = [...bar.value.querySelectorAll("button")];
  const now = list.indexOf(document.activeElement as HTMLButtonElement);
  list[(now + to + list.length) % list.length]?.focus();
}
function caretTo(cell: Pos) {
  editTable(props.editor.state, props.editor.view.dispatch, (e) =>
    e.caret(cell)
  );
}

// ---- changes

/** One change of the table; formulas: how many it adds. */
function run(
  change: (e: TableEdit, at: Pos) => boolean | void,
  formulas = 0
): boolean {
  notice.value = null;
  const { state, view } = props.editor;
  const size = countFormulas(state.doc) + formulas;
  if (formulas && size > MAX_FORMULAS) {
    notice.value = {
      text: t("editor.table.tooManyFormulas", { size, limit: MAX_FORMULAS }),
    };
    return false;
  }
  return editTable(state, view.dispatch, change);
}

let pending: ((lang: NumberStyle) => void) | null = null;
/** Does something that needs to know how the table writes numbers; asks when
 * 1,440 is all there is to tell. */
function withStyle(then: (lang: NumberStyle) => void) {
  const { grid } = table.value!;
  const style = tableStyle(grid, person.value);
  if (style !== "ask") return then(style);
  const text = unclearNumber(textsOf(grid.slice(1)))!.trim();
  pending = then;
  panel.value = {
    kind: "ask",
    text,
    options: (["en", "fr"] as const).map((lang) => {
      const read = readNumber(text, lang);
      return {
        lang,
        words: writeNumber("value" in read ? read.value : 0, person.value),
      };
    }),
  };
}
function answer(lang: NumberStyle) {
  const then = pending;
  panel.value = null;
  then?.(lang);
  if (!panel.value) props.editor.view.focus();
}

function total(col: number, kind: TotalKind) {
  withStyle((lang) => {
    let made: Pos | undefined;
    if (
      !run(
        (e) =>
          void (made = addTotal(
            e,
            col,
            kind,
            lang,
            t(`editor.table.total.${kind}`)
          )),
        1
      )
    )
      return;
    sayTitle(made!);
  });
}
/** A number among the titles is never left out in silence. */
function sayTitle(cell: Pos) {
  const now = tableIn(props.editor.state);
  const title = now?.results[cell.row]?.[cell.col]?.title;
  if (!title || title.row !== 0) return;
  notice.value = {
    text: t("editor.table.titleLeftOut", {
      text: now!.grid[0]![title.col]!.text.trim(),
    }),
    action: {
      label: t("editor.table.countIt"),
      run: () => run((e) => addTitles(e)),
    },
  };
}

const amount = ref("");
const amountValue = computed(() => {
  const read = readNumber(amount.value, person.value);
  return read.kind === "number" ? read.value : null;
});
function left() {
  const p = panel.value;
  const value = amountValue.value;
  if (p?.kind !== "amount" || value === null) return;
  withStyle((lang) => {
    const format = columnFormat(table.value!.grid, p.col, lang).format;
    const words = {
      total: t("editor.table.total.sum"),
      left: t("editor.table.leftOfAmount", {
        amount: writeNumber(value, lang, { format }),
      }),
    };
    run((e) => void addLeft(e, p.col, value, lang, words), 2);
    close(true);
  });
}
function saveColumn(spec: ColumnSpec, name: string) {
  const p = panel.value;
  if (p?.kind !== "column") return;
  const title = name || t("editor.table.amount");
  run(
    (e) =>
      p.at
        ? changeColumn(e, p.at, spec, title, p.lang)
        : addColumn(e, spec, title, p.lang),
    p.at ? 0 : table.value!.grid.length
  );
  close(true);
}

function writeFormula(cell?: Pos) {
  withStyle((lang) => {
    const now = table.value!;
    const where = cell ?? { row: now.row, col: now.col };
    const f = now.grid[where.row]![where.col]!.formula;
    const base = f
      ? { ...f, formula: undefined }
      : { lang, ...columnFormat(now.grid, where.col, lang) };
    panel.value = { kind: "field", at: where, table: now, base };
  });
}
function saveFormula(formula: string) {
  const p = panel.value;
  if (p?.kind !== "field") return;
  const has = p.table.grid[p.at.row]![p.at.col]!.formula;
  run(
    (e) => {
      const f: Formula = { ...p.base, formula: e.link(formula) };
      if (has) e.setFormula(p.at, f);
      else e.setCell(p.at, { formula: f });
      e.caret(p.at);
    },
    has ? 0 : 1
  );
  close(true);
  void nextTick(() => sayTitle(p.at));
}
function keepText(text: string) {
  const p = panel.value;
  if (p?.kind !== "field") return;
  run((e) => {
    e.setCell(p.at, { text });
    e.caret(p.at);
  });
  close(true);
}

// ---- the menus

const KINDS: TotalKind[] = ["sum", "average", "min", "max", "count"];
const groups = computed<TableGroup[]>(() => {
  const now = table.value;
  if (!now) return [];
  const { grid, row, col } = now;
  const style = tableStyle(grid, person.value);
  const lang = style === "ask" ? person.value : style;
  const numbers = numbersIn(now, col, lang);
  const column = columnName(grid, col, t);
  const sum = (kind: TotalKind): TableItem => {
    const { result, formula } = previewTotal(grid, col, kind, lang);
    const off = kind !== "count" && !numbers && !result.problem;
    return {
      key: `total-${kind}`,
      label: t(`editor.table.total.${kind}`),
      group: t("editor.table.thisColumn", { column }),
      hint: off
        ? t("editor.table.noNumbers")
        : style === "ask"
          ? ""
          : shownResult(result, formula),
      disabled: off,
      run: () => total(col, kind),
    };
  };
  const format = (key: string, label: string, f: NumberFormat): TableItem => ({
    key: `format-${key}`,
    label,
    hint: sample === null ? "" : writeNumber(sample, lang, f),
    disabled: !numbers && !grid.some((r) => r[col]?.formula),
    run: () => withStyle((l) => run((e) => setFormat(e, col, f, l))),
  });
  const typed = bodyRows(grid)
    .map(
      (r) =>
        (grid[r]![col]?.formula ? now.results[r]![col]?.value : undefined) ??
        valueIn(grid[r]![col], lang)
    )
    .find((v) => v !== null && v !== undefined);
  const sample = typed ?? null;
  const has = columnFormat(grid, col, lang);
  const decimals = has.decimals ?? 0;
  const kind = sortKind(now, col, lang);
  const sort = (down: boolean): TableItem => ({
    key: down ? "sort-down" : "sort-up",
    label: t(`editor.table.sort.${kind}.${down ? "down" : "up"}`),
    group: t("editor.table.sortBy", { column }),
    icon: down ? ArrowDown : ArrowUp,
    disabled: bodyRows(grid).length < 2,
    run: () => withStyle((l) => run((e) => sortRows(e, col, down, l))),
  });
  const word = (
    key: string,
    icon: TableItem["icon"],
    go: () => void,
    more: Partial<TableItem> = {}
  ): TableItem => ({
    key,
    label: more.label ?? t(`editor.table.${key}`),
    icon,
    run: go,
    ...more,
  });
  const end = firstTotalRow(grid);
  return [
    {
      key: "total",
      label: t("editor.table.groups.total"),
      icon: Sigma,
      items: [
        ...KINDS.map(sum),
        {
          key: "total-left",
          label: t("editor.table.leftOf"),
          group: t("editor.table.thisColumn", { column }),
          disabled: !numbers,
          run: () => {
            amount.value = "";
            panel.value = { kind: "amount", col };
          },
        },
        {
          key: "total-row",
          label: t("editor.table.rowTotals"),
          group: t("editor.table.eachRow"),
          disabled: grid[0]!.length < 2 || bodyRows(grid).length === 0,
          run: () =>
            withStyle((l) =>
              run(
                (e) => addRowTotals(e, l, t("editor.table.total.sum")),
                grid.length
              )
            ),
        },
      ],
    },
    {
      key: "calculate",
      label: t("editor.table.groups.calculate"),
      icon: Calculator,
      items: [
        word(
          "fromColumns",
          Columns3,
          () => withStyle((l) => (panel.value = { kind: "column", lang: l })),
          {
            disabled: !grid[0]!.some((_, c) => numbersIn(now, c, lang)),
            hint: grid[0]!.some((_, c) => numbersIn(now, c, lang))
              ? ""
              : t("editor.table.noNumbers"),
          }
        ),
        word("writeFormula", Hash, () => writeFormula(), {
          disabled: !!grid[row]![col]!.text.trim() && !grid[row]![col]!.formula,
        }),
      ],
    },
    {
      key: "format",
      label: t("editor.table.groups.format"),
      icon: Hash,
      items: [
        format("plain", t("editor.table.format.plain"), {}),
        format("group", t("editor.table.format.group"), {
          format: "group",
          ...(decimals ? { decimals } : {}),
        }),
        format("EUR", t("editor.table.format.EUR"), {
          format: "EUR",
          decimals: 2,
        }),
        format("USD", t("editor.table.format.USD"), {
          format: "USD",
          decimals: 2,
        }),
        format("GBP", t("editor.table.format.GBP"), {
          format: "GBP",
          decimals: 2,
        }),
        format("percent", t("editor.table.format.percent"), {
          format: "percent",
        }),
        format("more", t("editor.table.format.more"), {
          ...has,
          decimals: Math.min(decimals + 1, MAX_DECIMALS),
        }),
        format("fewer", t("editor.table.format.fewer"), {
          ...has,
          decimals: Math.max(decimals - 1, 0),
        }),
        ...CURRENCIES.slice(3).map((c) => ({
          ...format(c, currencyName(c), {
            format: c,
            decimals: c === "JPY" ? 0 : 2,
          }),
          group: t("editor.table.format.other"),
        })),
      ],
    },
    {
      key: "sort",
      label: t("editor.table.groups.sort"),
      icon: ArrowDownUp,
      items: [sort(false), sort(true)],
    },
    {
      key: "more",
      label: t("editor.table.groups.more"),
      icon: Ellipsis,
      items: [
        ...rowItems(row, grid, end),
        ...columnItems(col, grid),
        ...props.actions.map((a) => ({
          key: a.key,
          label: a.label,
          icon: a.icon,
          group: t("editor.table.label"),
          run: () => a.run(tableIndex()),
        })),
        word("delete-table", Trash2, () => run((e) => e.deleteTable()), {
          label: t("editor.slash.deleteTable"),
          danger: true,
        }),
      ],
    },
  ];
});
// Where the page is narrow, groups move into More from the right.
const BAR_ITEM = 108;
const barGroups = computed(() => {
  const all = groups.value.filter((g) => g.items.length);
  // A width of 0 is a page not laid out yet.
  const room = spot.width
    ? Math.max(2, Math.floor(spot.width / BAR_ITEM))
    : Infinity;
  if (all.length <= room) return all;
  const more = all[all.length - 1]!;
  const moved = all.slice(room - 1, -1);
  return [
    ...all.slice(0, room - 1),
    {
      ...more,
      items: [
        ...moved.flatMap((g) =>
          g.items.map((i) => ({ ...i, group: i.group ?? g.label }))
        ),
        ...more.items,
      ],
    },
  ];
});

const valueIn = (cell: Cell | undefined, lang: NumberStyle) => {
  const read = readNumber(cell?.text ?? "", lang);
  return "value" in read ? read.value : null;
};
const currencyName = (code: string) => {
  try {
    const name =
      new Intl.DisplayNames([locale.value], { type: "currency" }).of(code) ??
      code;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return code;
  }
};
function rowItems(row: number, grid: Cell[][], end: number): TableItem[] {
  const group = t("editor.table.thisRow");
  const item = (
    key: string,
    label: string,
    icon: TableItem["icon"],
    go: () => void,
    disabled = false
  ) => ({ key, label, icon, group, disabled, run: go });
  const total = row >= end;
  return [
    ...(total
      ? [
          item(
            "add-row",
            t("editor.table.addOverTotal"),
            BetweenHorizontalStart,
            () => run((e) => addRow(e, end))
          ),
        ]
      : [
          item(
            "add-row-before",
            t("editor.table.addRowBefore"),
            BetweenHorizontalStart,
            () => run((e) => addRow(e, row)),
            row === 0
          ),
          item("add-row", t("editor.slash.addRow"), BetweenHorizontalEnd, () =>
            run((e) => addRow(e, row + 1))
          ),
        ]),
    item(
      "move-row-up",
      t("editor.table.moveUp"),
      ArrowUp,
      () => run((e) => moveRow(e, row, row - 1)),
      !mayMoveRow(grid, row, row - 1)
    ),
    item(
      "move-row-down",
      t("editor.table.moveDown"),
      ArrowDown,
      () => run((e) => moveRow(e, row, row + 1)),
      !mayMoveRow(grid, row, row + 1)
    ),
    item(
      "copy-row",
      t("editor.table.copyRow"),
      Copy,
      () => run((e) => copyRow(e, row)),
      row === 0 || total
    ),
    item("delete-row", t("editor.slash.deleteRow"), Rows3, () =>
      run((e) => e.deleteRow(row))
    ),
  ];
}
function columnItems(col: number, grid: Cell[][]): TableItem[] {
  const group = t("editor.table.thisColumn", {
    column: columnName(grid, col, t),
  });
  const item = (
    key: string,
    label: string,
    icon: TableItem["icon"],
    go: () => void,
    disabled = false
  ) => ({ key, label, icon, group, disabled, run: go });
  return [
    item(
      "add-column-before",
      t("editor.table.addColumnBefore"),
      BetweenVerticalStart,
      () => run((e) => e.insertColumn(col))
    ),
    item("add-column", t("editor.slash.addColumn"), BetweenVerticalEnd, () =>
      run((e) => e.insertColumn(col + 1))
    ),
    item(
      "move-column-left",
      t("editor.table.moveLeft"),
      ArrowLeft,
      () => run((e) => moveColumn(e, col, col - 1)),
      col === 0
    ),
    item(
      "move-column-right",
      t("editor.table.moveRight"),
      ArrowRight,
      () => run((e) => moveColumn(e, col, col + 1)),
      col === grid[0]!.length - 1
    ),
    item("copy-column", t("editor.table.copyColumn"), Copy, () =>
      run((e) => copyColumn(e, col))
    ),
    item("delete-column", t("editor.slash.deleteColumn"), Columns3, () =>
      run((e) => e.deleteColumn(col))
    ),
  ];
}
function tableIndex(): number {
  let index = 0;
  props.editor.state.doc.nodesBetween(0, table.value!.pos, (node, pos) => {
    if (node.type.name === "table" && pos < table.value!.pos) index++;
    return !node.isTextblock;
  });
  return index;
}

const menuItems = computed<TableItem[]>(() => {
  const p = panel.value;
  if (p?.kind === "menu")
    return barGroups.value.find((g) => g.key === p.group)?.items ?? [];
  const now = table.value;
  if (p?.kind === "handle" && now)
    return p.axis === "row"
      ? rowItems(now.row, now.grid, firstTotalRow(now.grid))
      : columnItems(now.col, now.grid);
  // The sheet: every group under its name, the long list of currencies apart.
  return groups.value.flatMap((g) =>
    g.items
      .filter((i) => !(g.key === "format" && i.group))
      .map((i) => ({
        ...i,
        group:
          i.group && g.key !== "total"
            ? i.group
            : g.key === "total"
              ? i.group
              : g.label,
      }))
  );
});

// ---- a result

const chosen = computed(() => {
  const now = table.value;
  const p = panel.value;
  if (!now || p?.kind !== "card") return null;
  const cell = p.from ?? { row: now.row, col: now.col };
  const formula = now.grid[cell.row]?.[cell.col]?.formula;
  const result = now.results[cell.row]?.[cell.col];
  return formula && result ? { cell, formula, result, ...now } : null;
});

function openResult(pos: number, typed: boolean) {
  const now = tableIn(props.editor.state);
  if (!now || pos < now.pos) return;
  table.value = now;
  active.value = true;
  const from = { row: now.row, col: now.col };
  const result = now.results[from.row]?.[from.col];
  const problem = result?.problem;
  const culprit = problem?.cells[0];
  if (
    problem &&
    culprit &&
    ["unreadable_number", "number_with_words", "divided_by_zero"].includes(
      problem.code
    )
  )
    caretTo(culprit);
  panel.value = {
    kind: "card",
    typed,
    byKey: !typed,
    from,
    ...(problem ? { problem } : {}),
  };
  if (result)
    outlineCells(
      props.editor.view,
      placesOf(now, problem ? problem.cells : result.used)
    );
}

const card = computed(() => {
  const now = chosen.value;
  if (!now) return null;
  const { cell, formula, grid, result } = now;
  const { problem } = result;
  const actions: TableItem[] = [];
  const add = (key: string, label: string, go: () => void) =>
    actions.push({ key, label, run: () => (go(), closeCard()) });
  const spec = cell.row > 0 && specOf(formula.formula, cell.row, grid);
  const again = () => {
    caretTo(cell);
    outlineCells(props.editor.view, []);
    if (spec) panel.value = { kind: "column", lang: formula.lang, at: cell };
    else writeFormula(cell);
  };
  const kind = KINDS.find((k) => TOTALS[k] === formula.formula);
  const title = result.title
    ? t(
        result.title.row === 0
          ? "editor.table.titleLeftOut"
          : "editor.table.rowTitleLeftOut",
        {
          text: grid[result.title.row]![result.title.col]!.text.trim(),
        }
      )
    : undefined;

  if (problem) {
    const bad = problem.cells[0];
    const text = bad ? (grid[bad.row]?.[bad.col]?.text ?? "") : "";
    if (problem.code === "unreadable_number" && bad) {
      const other = readOtherway(text, formula.lang);
      if (other !== null) {
        const fixed = writeNumber(
          other,
          formula.lang,
          decimalsOf(other, columnFormat(grid, bad.col, formula.lang))
        );
        add("fix", t("editor.table.changeTo", { text: fixed }), () =>
          run((e) => e.setCell(bad, { text: fixed }))
        );
        add("style", t("editor.table.writes", { text: text.trim() }), () =>
          run((e) => setStyle(e, formula.lang === "en" ? "fr" : "en"))
        );
      }
    }
    if (problem.code === "number_with_words" && bad) {
      const read = readNumber(text, formula.lang);
      if ("value" in read) {
        const only = writeNumber(read.value, formula.lang);
        add("use", t("editor.table.use", { text: only }), () =>
          run((e) => e.setCell(bad, { text: only }))
        );
      }
      add("skip", t("editor.table.skip"), () => skipWords(cell, problem));
    }
    if (problem.code === "missing_cell")
      add("undo", t("editor.table.undo"), () => props.editor.commands.undo());
    if (
      ["missing_cell", "circular", "syntax", "divided_by_zero"].includes(
        problem.code
      )
    )
      add("again", t("editor.table.chooseAgain"), again);
  } else {
    if (kind)
      for (const k of KINDS.filter((k) => k !== kind))
        add(`change-${k}`, t(`editor.table.total.${k}`), () =>
          run((e) => changeTotal(e, cell, kind, k))
        );
    else add("change", t("editor.table.change"), again);
    add("format", t("editor.table.groups.format"), () => {
      caretTo(cell);
      panel.value = { kind: "menu", group: "format" };
    });
    if (formula.skip)
      add("unskip", t("editor.table.unskip"), () =>
        run((e) => e.setFormula(cell, { ...formula, skip: false }))
      );
    if (title && result.title!.row === 0)
      add("count", t("editor.table.countIt"), () => run((e) => addTitles(e)));
    if (cell.row >= firstTotalRow(grid))
      add("add-row", t("editor.table.addOverTotal"), () =>
        run((e) => addRow(e, firstTotalRow(grid)))
      );
    add("plain", t("editor.table.keepNumber"), () =>
      run((e) => {
        e.setCell(cell, { text: shownResult(result, formula) });
        e.caret(cell);
      })
    );
  }
  const words = problem
    ? problemWords(problem, grid, t)
    : explain(formula, cell, grid, result, t);
  const style =
    problem?.code === "unreadable_number" && actions.length
      ? t("editor.table.writesLike", {
          text: writeNumber(1440.5, formula.lang, {
            format: "group",
            decimals: 2,
          }),
        })
      : title;
  return { words, title: style, problem: !!problem, actions };
});
function closeCard() {
  if (panel.value?.kind === "card") close(true);
}
const decimalsOf = (value: number, f: NumberFormat): NumberFormat => ({
  format: f.format ?? (Math.abs(value) >= 1000 ? "group" : undefined),
  ...(f.decimals === undefined || Number.isInteger(value * 10 ** f.decimals)
    ? f.decimals === undefined
      ? {}
      : { decimals: f.decimals }
    : {}),
});
/** Another total in its place, with the row's word when the row is its own. */
function changeTotal(e: TableEdit, cell: Pos, was: TotalKind, kind: TotalKind) {
  const cells = e.grid[cell.row]!;
  const alone = cells.filter((c) => c.formula).length === 1;
  const label = cells.findIndex(
    (c) => c.text.trim() === t(`editor.table.total.${was}`)
  );
  const { format, decimals, ...f } = cells[cell.col]!.formula!;
  const next = previewTotal(e.grid, cell.col, kind, f.lang).formula;
  // Its own format stays, unless it counted.
  const kept = kind === "count" || was === "count" || !format ? {} : { format };
  e.setFormula(cell, {
    ...f,
    ...next,
    ...kept,
    decimals: next.decimals ?? (kind === "count" ? undefined : decimals),
  });
  if (alone && label >= 0)
    e.setCell(
      { row: cell.row, col: label },
      { text: t(`editor.table.total.${kind}`), bold: true }
    );
}
function skipWords(cell: Pos, problem: FormulaProblem) {
  run((e) => {
    e.setFormula(cell, {
      ...e.grid[cell.row]![cell.col]!.formula!,
      skip: true,
    });
    if (!e.results[cell.row]![cell.col]!.problem) return;
    // The result only passes on the problem of the formula it uses.
    const [bad] = problem.cells;
    e.setFormula(cell, {
      ...e.grid[cell.row]![cell.col]!.formula!,
      skip: undefined,
    });
    e.results.forEach((cells, row) =>
      cells.forEach((r, col) => {
        const p = r?.problem;
        if (
          p?.code === problem.code &&
          p.cells[0]?.row === bad?.row &&
          p.cells[0]?.col === bad?.col
        )
          e.setFormula(
            { row, col },
            { ...e.grid[row]![col]!.formula!, skip: true }
          );
      })
    );
  });
}

// ---- hints under the table

const hints = computed(() => {
  const now = table.value;
  void frame.value;
  if (!now || panel.value || says.value) return [];
  const { grid } = now;
  const style = tableStyle(grid, person.value);
  const end = firstTotalRow(grid);
  return grid[0]!.flatMap((_, col) => {
    const left = spot.lefts[col] ?? -1;
    if (left < 0 || grid.slice(end).some((r) => r[col]?.formula)) return [];
    const lang = style === "ask" ? person.value : style;
    if (
      grid.slice(1).some((r) => r[col]?.formula?.formula === "SUM(LEFT)") &&
      end === grid.length &&
      grid[0]!.length < 3
    )
      return [];
    return numbersIn(now, col, lang) >= 2 ? [{ col, left }] : [];
  });
});

const examples = computed(() =>
  props.starters.map((s) => {
    const node = fromMarkdown(s.markdown).content?.find(
      (n) => n.type === "table"
    );
    return node ? gridOfTable(node) : [];
  })
);
const typedOf = (cells: Cell[]) =>
  cells
    .filter((c) => !c.formula)
    .map((c) => c.text.trim())
    .join("\n");
const exampleRows = computed(() => {
  const now = table.value;
  if (!now) return [];
  const like = examples.value.find(
    (g) => g.length && typedOf(g[0]!) === typedOf(now.grid[0]!)
  );
  if (!like) return [];
  const rows = new Set(bodyRows(like).map((r) => typedOf(like[r]!)));
  return bodyRows(now.grid).filter((r) => rows.has(typedOf(now.grid[r]!)));
});
const says = computed(
  () =>
    notice.value ??
    (exampleRows.value.length
      ? {
          text: t("editor.table.examples"),
          action: {
            label: t("editor.table.clearExamples"),
            run: clearExamples,
          },
        }
      : null)
);
function clearExamples() {
  const rows = exampleRows.value;
  run((e) => {
    for (const row of rows)
      e.grid[row]!.forEach((cell, col) => {
        if (!cell.formula && cell.text) e.setCell({ row, col }, {});
      });
    e.caret({ row: rows[0]!, col: 0 });
  });
  props.editor.view.focus();
}

watch(
  () => [panel.value?.kind, table.value] as const,
  () => void nextTick(place)
);
onMounted(() => {
  props.editor.on("transaction", refresh);
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("focusout", onFocusOut);
  window.addEventListener("scroll", onMove, true);
  window.addEventListener("resize", onMove);
  active.value = props.root.contains(document.activeElement);
  refresh();
});
onBeforeUnmount(() => {
  props.editor.off("transaction", refresh);
  document.removeEventListener("focusin", onFocusIn);
  document.removeEventListener("focusout", onFocusOut);
  window.removeEventListener("scroll", onMove, true);
  window.removeEventListener("resize", onMove);
  cancelAnimationFrame(waiting);
});

defineExpose({
  openResult,
  write: () => {
    table.value = tableIn(props.editor.state);
    if (table.value) writeFormula();
  },
  openSheet: () => (panel.value = { kind: "sheet" }),
  say: (text: string, action?: { label: string; run: () => void }) =>
    (notice.value = { text, ...(action ? { action } : {}) }),
  groups: () => {
    table.value = tableIn(props.editor.state);
    return groups.value;
  },
  formulaHere: () => formulaAt(props.editor.state),
});
</script>
