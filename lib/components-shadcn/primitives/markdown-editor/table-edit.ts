import type { JSONContent } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import {
  type Node as PmNode,
  type NodeType,
  type Schema,
} from "@tiptap/pm/model";
import type { EditorState, Transaction } from "@tiptap/pm/state";
import { TextSelection } from "@tiptap/pm/state";
import { gridOfTable, GONE } from "../../../markdown/table-doc";
import {
  calculate,
  cellName,
  findCell,
  firstTotalRow,
  holds,
  isProblem,
  isYear,
  parseFormula,
  renameCells,
  type Cell,
  type CellResult,
  type Formula,
  type FormulaNode,
  type Pos,
} from "../../../markdown/table-formula";
import {
  formatOf,
  readNumber,
  roundTo,
  styleOf,
  writeNumber,
  type NumberFormat,
  type NumberStyle,
} from "../../../markdown/table-numbers";

// Editing a table with formulas (office ADR 124). Each change is made of small
// steps, so that someone else's typing in the same table is kept, and is one
// undo step.

export interface TableData {
  grid: Cell[][];
  results: (CellResult | undefined)[][];
}
// ProseMirror keeps an unchanged node as it is: only a changed table is
// calculated again.
const known = new WeakMap<PmNode, TableData>();
export function tableData(table: PmNode): TableData {
  let data = known.get(table);
  if (!data) {
    const grid = gridOfTable(table.toJSON() as JSONContent);
    known.set(table, (data = { grid, results: calculate(grid) }));
  }
  return data;
}

export interface TableAt extends TableData, Pos {
  pos: number;
  node: PmNode;
}

/** The table at a position, and the cell of it. */
export function tableAt(doc: PmNode, at: number): TableAt | null {
  const $at = doc.resolve(Math.min(at, doc.content.size));
  for (let d = $at.depth; d > 0; d--) {
    if ($at.node(d).type.spec.tableRole !== "table") continue;
    return {
      pos: $at.before(d),
      node: $at.node(d),
      row: $at.index(d),
      col: $at.depth > d ? $at.index(d + 1) : 0,
      ...tableData($at.node(d)),
    };
  }
  return null;
}
export const tableIn = (state: EditorState) =>
  tableAt(state.doc, state.selection.from);

/** Where a cell starts in the document. */
export function cellPos(table: PmNode, tablePos: number, { row, col }: Pos) {
  let pos = tablePos + 1;
  for (let r = 0; r < row; r++) pos += table.child(r).nodeSize;
  pos++;
  for (let c = 0; c < col; c++) pos += table.child(row).child(c).nodeSize;
  return pos;
}

export function countFormulas(doc: PmNode): number {
  let n = 0;
  doc.descendants((node) => {
    if (node.type.name === "tableFormula") n++;
  });
  return n;
}

const newId = () => `x${Math.random().toString(36).slice(2, 9)}`;

export interface NewCell {
  text?: string;
  formula?: Formula;
  bold?: boolean;
}

export class TableEdit {
  constructor(
    readonly tr: Transaction,
    readonly pos: number
  ) {
    closeHistory(tr);
  }
  get node(): PmNode {
    return this.tr.doc.nodeAt(this.pos)!;
  }
  get grid(): Cell[][] {
    return tableData(this.node).grid;
  }
  get results() {
    return tableData(this.node).results;
  }
  get width() {
    return this.node.firstChild!.childCount;
  }
  private get schema(): Schema {
    return this.node.type.schema;
  }
  at(cell: Pos) {
    return cellPos(this.node, this.pos, cell);
  }
  cell({ row, col }: Pos): PmNode {
    return this.node.child(row).child(col);
  }

  /** The name a formula gives a cell in the document: #id. */
  name(cell: Pos): string {
    const id = this.cell(cell).attrs.id as string | null;
    if (id) return `#${id}`;
    const made = newId();
    this.tr.setNodeAttribute(this.at(cell), "id", made);
    return `#${made}`;
  }
  /** A formula written with places (B2), as the document keeps it. */
  link(formula: string): string {
    return renameCells(formula, (name) => {
      if (name.startsWith("#")) return name;
      const at = findCell(this.grid, name);
      return at ? this.name(at) : GONE;
    });
  }

  private inside({ text, formula, bold }: NewCell): PmNode {
    const marks =
      bold && this.schema.marks.bold ? [this.schema.marks.bold.create()] : [];
    return this.schema.nodes.paragraph!.create(
      null,
      formula
        ? this.schema.nodes.tableFormula!.create({ ...formula }, null, marks)
        : text
          ? this.schema.text(text, marks)
          : null
    );
  }
  private make(type: NodeType, content: NewCell, align: unknown): PmNode {
    return type.create({ align: align ?? null }, this.inside(content));
  }
  setCell(cell: Pos, content: NewCell) {
    const from = this.at(cell) + 1;
    this.tr.replaceWith(
      from,
      from + this.cell(cell).content.size,
      this.inside(content)
    );
  }
  setFormula(cell: Pos, formula: Formula) {
    const start = this.at(cell);
    this.cell(cell).descendants((node, pos) => {
      if (node.type.name !== "tableFormula") return true;
      this.tr.setNodeMarkup(start + 1 + pos, null, { ...formula }, node.marks);
      return false;
    });
  }

  insertRow(at: number, cells: NewCell[] = []) {
    const row = this.node.maybeChild(at - 1) ?? this.node.firstChild!;
    const type =
      at === 0 ? this.schema.nodes.tableHeader! : this.schema.nodes.tableCell!;
    let pos = this.pos + 1;
    for (let r = 0; r < at; r++) pos += this.node.child(r).nodeSize;
    const made: PmNode[] = [];
    row.forEach((beside, _, col) =>
      made.push(this.make(type, cells[col] ?? {}, beside.attrs.align))
    );
    this.tr.insert(pos, row.type.create(null, made));
  }
  insertColumn(at: number, cells: NewCell[] = [], align?: string) {
    for (let r = this.node.childCount - 1; r >= 0; r--) {
      const row = this.node.child(r);
      const type = (row.maybeChild(at - 1) ?? row.firstChild!).type;
      const pos =
        at < row.childCount
          ? this.at({ row: r, col: at })
          : this.at({ row: r, col: row.childCount - 1 }) +
            row.lastChild!.nodeSize;
      this.tr.insert(pos, this.make(type, cells[r] ?? {}, align));
    }
  }
  deleteRow(row: number) {
    if (this.node.childCount === 1) return this.deleteTable();
    const from = this.at({ row, col: 0 }) - 1;
    this.tr.delete(from, from + this.node.child(row).nodeSize);
  }
  deleteColumn(col: number) {
    if (this.width === 1) return this.deleteTable();
    for (let row = this.node.childCount - 1; row >= 0; row--) {
      const cell = this.node.child(row).maybeChild(col);
      if (!cell) continue;
      const from = this.at({ row, col });
      this.tr.delete(from, from + cell.nodeSize);
    }
  }
  deleteTable() {
    this.tr.delete(this.pos, this.pos + this.node.nodeSize);
  }
  caret(cell: Pos) {
    const end = this.at(cell) + this.cell(cell).nodeSize - 1;
    this.tr.setSelection(TextSelection.near(this.tr.doc.resolve(end), -1));
  }
}

/** Runs one change of the caret's table; false outside a table. */
export function editTable(
  state: EditorState,
  dispatch: (tr: Transaction) => void,
  change: (edit: TableEdit, at: Pos) => boolean | void
): boolean {
  const table = tableIn(state);
  if (!table) return false;
  const edit = new TableEdit(state.tr, table.pos);
  if (change(edit, { row: table.row, col: table.col }) === false) return false;
  if (edit.tr.docChanged || edit.tr.selectionSet)
    dispatch(edit.tr.scrollIntoView());
  return true;
}

// ---- what a table says

export const textsOf = (grid: Cell[][], col?: number): string[] =>
  grid.flatMap((cells) =>
    (col === undefined ? cells : cells.slice(col, col + 1))
      .filter((c) => !c.formula)
      .map((c) => c.text)
  );

/** How a table writes its numbers: what its formulas say, else its cells. */
export function tableStyle(
  grid: Cell[][],
  person: NumberStyle
): NumberStyle | "ask" {
  const formula = grid.flat().find((c) => c.formula)?.formula;
  return formula?.lang ?? styleOf(textsOf(grid.slice(1))) ?? person;
}

/** The rows between the titles and the first total. */
export function bodyRows(grid: Cell[][]): number[] {
  const out: number[] = [];
  for (let r = 1; r < firstTotalRow(grid); r++) out.push(r);
  return out;
}

export function columnFormat(
  grid: Cell[][],
  col: number,
  lang: NumberStyle
): NumberFormat {
  const rows = grid.slice(1);
  const made = rows.map((r) => r[col]?.formula).find((f) => f?.format);
  if (made)
    return {
      format: made.format,
      ...(made.decimals === undefined ? {} : { decimals: made.decimals }),
    };
  return formatOf(textsOf(rows, col), lang);
}

/** Whether a column has numbers to add up, and how many. */
export function numbersIn(
  { grid, results }: TableData,
  col: number,
  lang: NumberStyle
): number {
  return bodyRows(grid).filter((r) => {
    const cell = grid[r]?.[col];
    if (!cell) return false;
    if (cell.formula) return results[r]?.[col]?.value !== undefined;
    return readNumber(cell.text, lang).kind === "number";
  }).length;
}

// ---- totals

export type TotalKind = "sum" | "average" | "min" | "max" | "count";
export const TOTALS: Record<TotalKind, string> = {
  sum: "SUM(ABOVE)",
  average: "AVERAGE(ABOVE)",
  min: "MIN(ABOVE)",
  max: "MAX(ABOVE)",
  count: "COUNTA(ABOVE)",
};

const isFormula = (cell: Cell | undefined, formula: string) =>
  cell?.formula?.formula === formula;
export const totalRowOf = (grid: Cell[][], kind: TotalKind) =>
  grid.findIndex((cells) => cells.some((c) => isFormula(c, TOTALS[kind])));

/** What a total would show before it is chosen. */
export function previewTotal(
  grid: Cell[][],
  col: number,
  kind: TotalKind,
  lang: NumberStyle
): { result: CellResult; formula: Formula } {
  const formula: Formula = {
    formula: TOTALS[kind],
    lang,
    ...(kind === "count" ? {} : columnFormat(grid, col, lang)),
  };
  const end = firstTotalRow(grid);
  const tried = [
    ...grid.slice(0, end),
    grid[0]!.map(
      (_, c): Cell => (c === col ? { text: "", formula } : { text: "" })
    ),
  ];
  const result = calculate(tried)[end]![col]!;
  return { result, formula: { ...formula, ...readable([result], formula) } };
}

/** Two decimals for results that would show a long row of them. */
const readable = (
  results: (CellResult | undefined)[],
  { format, decimals }: NumberFormat
): NumberFormat =>
  decimals === undefined &&
  format !== "percent" &&
  results.some(
    ({ value } = { used: [], empty: 0, words: [] }) =>
      value !== undefined && roundTo(value, 2) !== roundTo(value, 10)
  )
    ? { decimals: 2 }
    : {};

function labelled(width: number, col: number, label: string): NewCell[] {
  const cells: NewCell[] = Array.from({ length: width }, () => ({}));
  const at = col > 0 ? 0 : width > 1 ? 1 : -1;
  if (at >= 0) cells[at] = { text: label, bold: true };
  return cells;
}

/** Adds a total under a column, in the row that already has such totals. */
export function addTotal(
  edit: TableEdit,
  col: number,
  kind: TotalKind,
  lang: NumberStyle,
  label: string
): Pos {
  const { formula } = previewTotal(edit.grid, col, kind, lang);
  let row = totalRowOf(edit.grid, kind);
  if (row >= 0) edit.setCell({ row, col }, { formula, bold: true });
  else {
    row = edit.grid.length;
    // Under the other totals, over what is left of an amount.
    for (let r = row - 1; r > 0; r--) {
      if (!edit.grid[r]!.some((c) => c.formula && isAbove(c.formula))) continue;
      row = r + 1;
      break;
    }
    // The empty rows of a new table are filled later: a total goes last.
    const cells = labelled(edit.width, col, label);
    cells[col] = { formula, bold: true };
    edit.insertRow(row, cells);
  }
  return { row, col };
}
const isAbove = (f: Formula) => {
  const tree = parseFormula(f.formula);
  return !isProblem(tree) && holds(tree, "above");
};

/** "Left of 500": an amount less the column's total, under it. */
export function addLeft(
  edit: TableEdit,
  col: number,
  amount: number,
  lang: NumberStyle,
  words: { total: string; left: string }
): Pos {
  let row = edit.grid.findIndex((r) => isFormula(r[col], TOTALS.sum));
  if (row < 0) row = addTotal(edit, col, "sum", lang, words.total).row;
  const { format, decimals } = edit.grid[row]![col]!.formula!;
  const cells = labelled(edit.width, col, words.left);
  cells[col] = {
    formula: {
      formula: `${amount}-${edit.name({ row, col })}`,
      lang,
      ...(format ? { format } : {}),
      ...(decimals === undefined ? {} : { decimals }),
    },
    bold: true,
  };
  edit.insertRow(edit.grid.length, cells);
  return { row: edit.grid.length - 1, col };
}

/** The total of a row, in its last cell when that is free, else a new column. */
export function addRowTotals(
  edit: TableEdit,
  lang: NumberStyle,
  label: string
): void {
  const grid = edit.grid;
  const body = new Set(bodyRows(grid));
  const last = edit.width - 1;
  const totals = totalRowOf(grid, "sum");
  const formats = grid[0]!.map((_, c) => columnFormat(grid, c, lang));
  const format =
    formats.find((f) => f.format) ?? formats.find((f) => f.decimals);
  const cells = grid.map((_, row): NewCell => {
    if (row === 0) return { text: label };
    if (!body.has(row) && row !== totals) return {};
    return {
      formula: {
        formula: row === totals ? TOTALS.sum : "SUM(LEFT)",
        lang,
        ...format,
      },
      bold: true,
    };
  });
  const free = grid.every((cells) => {
    const cell = cells[last];
    return !cell || (!cell.text.trim() && !cell.formula);
  });
  if (free && last > 1)
    cells.forEach((cell, row) => edit.setCell({ row, col: last }, cell));
  else edit.insertColumn(edit.width, cells, "right");
}

// ---- calculated columns

export type Side = { col: number } | { value: number };
export type ColumnOp = "+" | "-" | "*" | "/" | "%";
export interface ColumnSpec {
  left: Side;
  op: ColumnOp;
  right: Side;
}

const isPercent = (grid: Cell[][], col: number, lang: NumberStyle) =>
  columnFormat(grid, col, lang).format === "percent";

/** The formula of a calculated column in one row, with places. */
export function columnFormula(
  spec: ColumnSpec,
  row: number,
  grid: Cell[][],
  lang: NumberStyle
): string {
  const side = (s: Side) =>
    "col" in s
      ? cellName({ row, col: s.col })
      : s.value < 0
        ? `(0${s.value})`
        : String(s.value);
  const [a, b] = [side(spec.left), side(spec.right)];
  if (spec.op !== "%") return `${a}${spec.op}${b}`;
  return "col" in spec.left && isPercent(grid, spec.left.col, lang)
    ? `${a}*${b}`
    : `${a}/100*${b}`;
}

/** The columns and the sign of a formula made by columnFormula, or null. */
export function specOf(
  formula: string,
  row: number,
  grid: Cell[][]
): ColumnSpec | null {
  const tree = parseFormula(formula);
  if (isProblem(tree) || !("args" in tree) || tree.args.length !== 2)
    return null;
  const side = (n: FormulaNode): Side | null => {
    if (n.op === "number") return { value: (n as { value: number }).value };
    if (n.op !== "cell") return null;
    const at = findCell(grid, (n as { name: string }).name);
    return at?.row === row ? { col: at.col } : null;
  };
  const [a, b] = tree.args as [FormulaNode, FormulaNode];
  const right = side(b);
  if (tree.op === "*" && a.op === "/" && "args" in a) {
    const [of, by] = [side(a.args[0]!), side(a.args[1]!)];
    return of && right && by && "value" in by && by.value === 100
      ? { left: of, op: "%", right }
      : null;
  }
  const left = side(a);
  return left && right && ["+", "-", "*", "/"].includes(tree.op)
    ? { left, op: tree.op as ColumnOp, right }
    : null;
}

function specFormat(
  spec: ColumnSpec,
  grid: Cell[][],
  lang: NumberStyle
): NumberFormat {
  const formats = [spec.right, spec.left].map((s) =>
    "col" in s ? columnFormat(grid, s.col, lang) : {}
  );
  // Money by money is no money; a rate gives what it is a rate of.
  if (spec.op === "/" && formats.every((f) => f.format)) return {};
  return (
    formats.find((f) => f.format && f.format !== "percent") ??
    formats.find((f) => f.format !== "percent" && f.decimals) ??
    {}
  );
}

export function previewColumn(
  spec: ColumnSpec,
  grid: Cell[][],
  lang: NumberStyle
): { row: number; result: CellResult; formula: Formula } | null {
  const row =
    bodyRows(grid).find((r) =>
      [spec.left, spec.right].every(
        (s) =>
          "value" in s ||
          grid[r]![s.col]?.formula ||
          grid[r]![s.col]?.text.trim()
      )
    ) ?? bodyRows(grid)[0];
  if (row === undefined) return null;
  const formula: Formula = {
    formula: renameCells(columnFormula(spec, row, grid, lang), (n) => n),
    lang,
    ...specFormat(spec, grid, lang),
  };
  const tried = grid.map((cells, r): Cell[] =>
    r === row ? [...cells, { text: "", formula }] : cells
  );
  const result = calculate(tried)[row]![grid[0]!.length]!;
  return {
    row,
    result,
    formula: { ...formula, ...readable([result], formula) },
  };
}

function specFormatOf(
  spec: ColumnSpec,
  grid: Cell[][],
  lang: NumberStyle
): NumberFormat {
  const format = specFormat(spec, grid, lang);
  const body = bodyRows(grid);
  const tried = grid.map((cells, row): Cell[] => [
    ...cells,
    {
      text: "",
      ...(body.includes(row)
        ? {
            formula: {
              formula: columnFormula(spec, row, grid, lang),
              lang,
            },
          }
        : {}),
    },
  ]);
  const results = calculate(tried).map((r) => r[grid[0]!.length]);
  return { ...format, ...readable(results, format) };
}

export function addColumn(
  edit: TableEdit,
  spec: ColumnSpec,
  name: string,
  lang: NumberStyle
) {
  const grid = edit.grid;
  const format = specFormatOf(spec, grid, lang);
  const body = new Set(bodyRows(grid));
  const totals = totalRowOf(grid, "sum");
  const cells = grid.map((_, row): NewCell => {
    if (row === 0) return { text: name };
    if (row === totals)
      return { formula: { formula: TOTALS.sum, lang, ...format }, bold: true };
    if (!body.has(row)) return {};
    const formula = edit.link(columnFormula(spec, row, grid, lang));
    return { formula: { formula, lang, ...format } };
  });
  edit.insertColumn(edit.width, cells, "right");
}

/** Whether two rows calculate a cell in the same way, each from its own. */
function relative(formula: string, row: number, grid: Cell[][]): string {
  return renameCells(formula, (name) => {
    const at = findCell(grid, name);
    return at?.row === row ? `#c${at.col}` : name;
  });
}

/** The rows of a column that share the formula of one of them. */
export function sameRows(grid: Cell[][], { row, col }: Pos): number[] {
  const f = grid[row]?.[col]?.formula;
  if (!f) return [];
  const like = relative(f.formula, row, grid);
  return bodyRows(grid).filter((r) => {
    const other = grid[r]![col]?.formula;
    return other && relative(other.formula, r, grid) === like;
  });
}

export function changeColumn(
  edit: TableEdit,
  at: Pos,
  spec: ColumnSpec,
  name: string,
  lang: NumberStyle
) {
  const grid = edit.grid;
  for (const row of sameRows(grid, at)) {
    const formula = edit.link(columnFormula(spec, row, grid, lang));
    edit.setFormula(
      { row, col: at.col },
      { ...grid[row]![at.col]!.formula!, formula }
    );
  }
  if (name !== grid[0]![at.col]!.text)
    edit.setCell({ row: 0, col: at.col }, { text: name });
}

// ---- rows and columns

/**
 * Adds a row; it calculates as the rows beside it do. Over the first total,
 * it is counted; row 0 stays the titles.
 */
export function addRow(edit: TableEdit, at: number) {
  const grid = edit.grid;
  const body = bodyRows(grid);
  const beside = [at - 1, at].filter((r) => body.includes(r));
  const cells = grid[0]!.map((_, col): NewCell => {
    const from = beside[0];
    const f = from === undefined ? undefined : grid[from]![col]?.formula;
    if (!f || from === undefined || beside.length === 0) return {};
    const like = sameRows(grid, { row: from, col });
    return beside.every((r) => like.includes(r)) ? { formula: f } : {};
  });
  edit.insertRow(
    Math.max(1, at),
    cells.map(() => ({}))
  );
  const row = Math.max(1, at);
  cells.forEach((cell, col) => {
    if (cell.formula)
      edit.setCell(
        { row, col },
        { formula: rebased(edit, cell.formula, grid, beside[0]!, row) }
      );
  });
  edit.caret({
    row,
    col: Math.max(
      0,
      cells.findIndex((c) => !c.formula)
    ),
  });
}

function rebased(
  edit: TableEdit,
  f: Formula,
  grid: Cell[][],
  from: number,
  to: number
): Formula {
  return {
    ...f,
    formula: renameCells(f.formula, (name) => {
      const at = findCell(grid, name);
      return at?.row === from ? edit.name({ row: to, col: at.col }) : name;
    }),
  };
}

/** The place after the last row of the caret's kind: over the first total. */
export const endOfBody = (grid: Cell[][]) => firstTotalRow(grid);

export function copyRow(edit: TableEdit, row: number) {
  const grid = edit.grid;
  edit.insertRow(row + 1);
  const cells = edit.node.child(row);
  for (let col = cells.childCount - 1; col >= 0; col--) {
    const from = edit.at({ row: row + 1, col }) + 1;
    edit.tr.replaceWith(
      from,
      from + edit.cell({ row: row + 1, col }).content.size,
      cells.child(col).content
    );
  }
  grid[row]!.forEach((cell, col) => {
    if (cell.formula)
      edit.setFormula(
        { row: row + 1, col },
        rebased(edit, cell.formula, grid, row, row + 1)
      );
  });
  edit.caret({ row: row + 1, col: 0 });
}

export function copyColumn(edit: TableEdit, col: number) {
  const { grid, node } = edit;
  edit.insertColumn(col + 1);
  for (let row = grid.length - 1; row >= 0; row--) {
    const from = edit.at({ row, col: col + 1 });
    const old = edit.cell({ row, col: col + 1 });
    const cell = node.child(row).child(col);
    edit.tr.replaceWith(
      from,
      from + old.nodeSize,
      cell.type.create({ ...cell.attrs, id: null }, cell.content)
    );
  }
}

/** Whether a row may stand somewhere: titles first, totals last. */
export const mayMoveRow = (grid: Cell[][], from: number, to: number) => {
  const end = firstTotalRow(grid);
  return from !== to && from > 0 && to > 0 && from < end && to < end;
};
export function moveRow(edit: TableEdit, from: number, to: number) {
  if (!mayMoveRow(edit.grid, from, to)) return;
  const row = edit.node.child(from);
  const at = edit.at({ row: from, col: 0 }) - 1;
  edit.tr.delete(at, at + row.nodeSize);
  let pos = edit.pos + 1;
  for (let r = 0; r < to; r++) pos += edit.node.child(r).nodeSize;
  edit.tr.insert(pos, row);
  edit.caret({ row: to, col: 0 });
}
export function moveColumn(edit: TableEdit, from: number, to: number) {
  if (from === to || to < 0 || to >= edit.width) return;
  for (let row = edit.node.childCount - 1; row >= 0; row--) {
    const cell = edit.cell({ row, col: from });
    const at = edit.at({ row, col: from });
    edit.tr.delete(at, at + cell.nodeSize);
    const cells = edit.node.child(row);
    const pos =
      to < cells.childCount
        ? edit.at({ row, col: to })
        : edit.at({ row, col: to - 1 }) + cells.lastChild!.nodeSize;
    edit.tr.insert(pos, cell);
  }
  edit.caret({ row: 0, col: to });
}

/** An empty row of titles over the first row, which is then counted. */
export function addTitles(edit: TableEdit) {
  const { tableCell } = edit.node.type.schema.nodes;
  edit.grid[0]!.forEach((_, col) =>
    edit.tr.setNodeMarkup(edit.at({ row: 0, col }), tableCell)
  );
  edit.insertRow(0);
}
/** The first row becomes the titles, in the place of an empty one. */
export function useTitles(edit: TableEdit) {
  const { tableHeader } = edit.node.type.schema.nodes;
  edit.deleteRow(0);
  edit.grid[0]!.forEach((_, col) =>
    edit.tr.setNodeMarkup(edit.at({ row: 0, col }), tableHeader)
  );
}
/** Whether a first row reads as titles: no number but years. */
export const areTitles = (cells: string[]) =>
  cells.every(
    (c) =>
      isYear(c) ||
      (["en", "fr"] as const).every((l) => readNumber(c, l).kind !== "number")
  );

// ---- numbers

const ownDecimals = (value: number) => {
  const text = String(roundTo(value, 10));
  return /e/.test(text) ? 0 : (text.split(".")[1]?.length ?? 0);
};

/** Writes the numbers of a column in a format; a typed digit is never lost. */
export function setFormat(
  edit: TableEdit,
  col: number,
  format: NumberFormat,
  lang: NumberStyle
) {
  const grid = edit.grid;
  for (let row = grid.length - 1; row >= 0; row--) {
    const cell = grid[row]![col];
    if (!cell) continue;
    if (cell.formula) {
      if (row === 0 || cell.formula.formula === TOTALS.count) continue;
      const { formula, skip } = cell.formula;
      edit.setFormula(
        { row, col },
        {
          formula,
          lang: cell.formula.lang,
          ...(skip ? { skip } : {}),
          ...format,
        }
      );
      continue;
    }
    if (row === 0) continue;
    const read = readNumber(cell.text, lang);
    if (read.kind !== "number") continue;
    const own = ownDecimals(
      format.format === "percent" ? read.value * 100 : read.value
    );
    const text = writeNumber(read.value, lang, {
      ...format,
      ...(format.decimals === undefined
        ? {}
        : { decimals: Math.max(format.decimals, own) }),
    });
    if (text !== cell.text) edit.setCell({ row, col }, { text });
  }
  grid.forEach((_, row) =>
    edit.tr.setNodeAttribute(edit.at({ row, col }), "align", "right")
  );
}

/** Says how a table writes its numbers, to all its formulas. */
export function setStyle(edit: TableEdit, lang: NumberStyle) {
  edit.grid.forEach((cells, row) =>
    cells.forEach((cell, col) => {
      if (cell.formula && cell.formula.lang !== lang)
        edit.setFormula({ row, col }, { ...cell.formula, lang });
    })
  );
}
