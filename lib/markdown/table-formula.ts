/**
 * A small calculator for the tables of a page (office ADR 124): totals, cells,
 * ranges, and problems a person can act on. It runs nothing: a formula is
 * parsed into a tree that calculate walks. The twin of Office's
 * service/table_formula.go: both pass table-formula-cases.json.
 */
import {
  CURRENCIES,
  MAX_DECIMALS,
  readNumber,
  roundTo,
  writeNumber,
  type NumberFormat,
  type NumberStyle,
} from "./table-numbers";

export const MAX_FORMULA_LENGTH = 500;
export const MAX_FORMULAS = 200;
export const MAX_TABLE_CELLS = 2_000;
export const MAX_OPERATIONS = 100;
export const MAX_DEPTH = 20;

/** A formula as a cell keeps it. Its cells are named B2, or #id in a document
 * edited together. */
export interface Formula extends NumberFormat {
  formula: string;
  lang: NumberStyle;
  /** Leave out the cells that hold a number and words. */
  skip?: boolean;
}

export interface Cell {
  text: string;
  id?: string;
  formula?: Formula;
}

export interface Pos {
  row: number;
  col: number;
}

export type ProblemCode =
  | "unreadable_number"
  | "number_with_words"
  | "divided_by_zero"
  | "missing_cell"
  | "circular"
  | "too_large"
  | "syntax";

export interface FormulaProblem {
  code: ProblemCode;
  cells: Pos[];
  /** Where the text stops being a formula (syntax). */
  at?: number;
  size?: number;
  limit?: number;
}

export interface CellResult {
  /** Without a value nor a problem, the result is empty. */
  value?: number;
  problem?: FormulaProblem;
  used: Pos[];
  empty: number;
  words: Pos[];
  /** A number among the titles, which a total leaves out. */
  title?: Pos;
}

export type FormulaNode =
  | { op: "number"; value: number }
  | { op: "cell"; name: string }
  | { op: "range"; from: string; to: string }
  | { op: "above" | "left" }
  | { op: string; args: FormulaNode[] };

export const FUNCTIONS: Record<string, [min: number, max: number]> = {
  SUM: [1, 50],
  AVERAGE: [1, 50],
  MIN: [1, 50],
  MAX: [1, 50],
  COUNT: [1, 50],
  COUNTA: [1, 50],
  ROUND: [1, 2],
  ABS: [1, 1],
  IF: [2, 3],
};
const OVER_CELLS = ["SUM", "AVERAGE", "MIN", "MAX", "COUNT", "COUNTA"];

class Refused extends Error {
  constructor(readonly problem: FormulaProblem) {
    super(problem.code);
  }
}
const refuse = (code: ProblemCode, more: Partial<FormulaProblem> = {}) =>
  new Refused({ code, cells: [], ...more });

const TOKEN =
  /\s*(?:(\d+(?:\.\d+)?|\.\d+)|(#\w+|[A-Za-z]+\d*)|(<=|>=|<>|[-+*/()<>=:,]))/y;
const CELL = /^([A-Z]{1,2})([1-9]\d{0,4})$/;

const parsed = new Map<string, FormulaNode | FormulaProblem>();

/** The tree of a formula written without its "=", or why it is not one. */
export function parseFormula(text: string): FormulaNode | FormulaProblem {
  let out = parsed.get(text);
  if (!out) {
    try {
      out = parse(text);
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      out = e.problem;
    }
    if (parsed.size > 1_000) parsed.clear();
    parsed.set(text, out);
  }
  return out;
}

export const isProblem = (
  n: FormulaNode | FormulaProblem
): n is FormulaProblem => "code" in n;

function parse(text: string): FormulaNode {
  if (text.length > MAX_FORMULA_LENGTH)
    throw refuse("too_large", { size: text.length, limit: MAX_FORMULA_LENGTH });
  const tokens: { text: string; at: number }[] = [];
  TOKEN.lastIndex = 0;
  let end = text.trimEnd().length;
  while (TOKEN.lastIndex < end) {
    const at = TOKEN.lastIndex;
    const m = TOKEN.exec(text);
    if (!m) throw refuse("syntax", { at });
    const word = m[1] ?? m[2] ?? m[3]!;
    tokens.push({
      text: word.startsWith("#") ? word : word.toUpperCase(),
      at: TOKEN.lastIndex - word.length,
    });
  }
  end = text.length;
  let i = 0;
  let operations = 0;
  const peek = () => tokens[i]?.text;
  const bad = () => refuse("syntax", { at: tokens[i]?.at ?? end });
  const take = (want: string) => {
    if (peek() !== want) throw bad();
    i++;
  };
  const node = (op: string, args: FormulaNode[]): FormulaNode => {
    if (++operations > MAX_OPERATIONS)
      throw refuse("too_large", { size: operations, limit: MAX_OPERATIONS });
    return { op, args };
  };
  const chain =
    (next: (d: number) => FormulaNode, ops: string[]) =>
    (d: number): FormulaNode => {
      let left = next(d);
      while (ops.includes(peek()!)) {
        const op = tokens[i++]!.text;
        left = node(op, [left, next(d)]);
      }
      return left;
    };
  const single = (d: number): FormulaNode => {
    if (d > MAX_DEPTH) throw refuse("too_large", { size: d, limit: MAX_DEPTH });
    const word = peek();
    if (word === undefined) throw bad();
    if (word === "-" || word === "+") {
      i++;
      const arg = single(d + 1);
      return word === "-" ? node("neg", [arg]) : arg;
    }
    if (word === "(") {
      i++;
      const inside = compare(d + 1);
      take(")");
      return inside;
    }
    if (/^[\d.]/.test(word)) {
      i++;
      return { op: "number", value: Number(word) };
    }
    if (word === "ABOVE" || word === "LEFT") {
      i++;
      return { op: word.toLowerCase() as "above" };
    }
    const name = (w?: string) => !!w && (w.startsWith("#") || CELL.test(w));
    if (name(word)) {
      i++;
      if (peek() !== ":") return { op: "cell", name: word };
      i++;
      if (!name(peek())) throw bad();
      return { op: "range", from: word, to: tokens[i++]!.text };
    }
    const arity = Object.keys(FUNCTIONS).includes(word)
      ? FUNCTIONS[word]
      : undefined;
    if (!arity) throw bad();
    i++;
    take("(");
    const args = [compare(d + 1)];
    while (peek() === ",") {
      i++;
      args.push(compare(d + 1));
    }
    if (args.length < arity[0] || args.length > arity[1]) throw bad();
    take(")");
    return node(word, args);
  };
  const times = chain(single, ["*", "/"]);
  const plus = chain(times, ["+", "-"]);
  const compare = chain(plus, ["<", "<=", ">", ">=", "=", "<>"]);
  const tree = compare(1);
  if (i < tokens.length) throw bad();
  checkRanges(tree, false);
  return tree;
}

// A range stands only inside a function over cells.
function checkRanges(node: FormulaNode, inside: boolean) {
  if (
    !inside &&
    (node.op === "range" || node.op === "above" || node.op === "left")
  )
    throw refuse("syntax", { at: 0 });
  if ("args" in node)
    for (const arg of node.args) checkRanges(arg, OVER_CELLS.includes(node.op));
}

export const holds = (node: FormulaNode, op: string): boolean =>
  node.op === op || ("args" in node && node.args.some((a) => holds(a, op)));

/** Rewrites the names of cells in a formula. */
export const renameCells = (formula: string, to: (name: string) => string) =>
  formula.replace(/#\w+|\b[A-Za-z]{1,2}[1-9]\d{0,4}\b/g, (n) =>
    to(n.startsWith("#") ? n : n.toUpperCase())
  );

export function cellName({ row, col }: Pos): string {
  let name = "";
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name + (row + 1);
}

export function cellAt(name: string): Pos | null {
  const m = CELL.exec(name);
  if (!m) return null;
  let col = 0;
  for (const c of m[1]!) col = col * 26 + c.charCodeAt(0) - 64;
  return { row: Number(m[2]) - 1, col: col - 1 };
}

/** The place of a cell named B2 or #id in a table. */
export function findCell(grid: Cell[][], name: string): Pos | null {
  if (name.startsWith("#")) {
    const id = name.slice(1);
    for (const [row, cells] of grid.entries()) {
      const col = cells.findIndex((c) => c.id === id);
      if (col >= 0) return { row, col };
    }
    return null;
  }
  const at = cellAt(name);
  return at && grid[at.row]?.[at.col] ? at : null;
}

const has = (cell: Cell | undefined, op: string) => {
  if (!cell?.formula) return false;
  const tree = parseFormula(cell.formula.formula);
  return !isProblem(tree) && holds(tree, op);
};

/** The first row that holds a total of what is above; none: the row count. */
export function firstTotalRow(grid: Cell[][]): number {
  const row = grid.findIndex((cells) => cells.some((c) => has(c, "above")));
  return row < 0 ? grid.length : row;
}

/** A year among the titles (Item, 2025, 2026) is a title. */
export const isYear = (text: string) =>
  /^(19|20)\d\d$|^2100$/.test(text.trim());

const cellCount = (grid: Cell[][]) =>
  grid.reduce((n, cells) => n + cells.length, 0);

/** The result of every formula of a table; undefined where there is none. */
export function calculate(grid: Cell[][]): (CellResult | undefined)[][] {
  const results = grid.map((cells) =>
    cells.map((): CellResult | undefined => undefined)
  );
  const size = cellCount(grid);
  const running = new Set<Cell>();
  const lastRow = firstTotalRow(grid);

  const resultAt = (at: Pos): CellResult => {
    const done = results[at.row]![at.col];
    if (done) return done;
    const cell = grid[at.row]![at.col]!;
    const result: CellResult = { used: [], empty: 0, words: [] };
    if (running.has(cell))
      return { ...result, problem: { code: "circular", cells: [at] } };
    running.add(cell);
    try {
      if (size > MAX_TABLE_CELLS)
        throw refuse("too_large", { size, limit: MAX_TABLE_CELLS });
      const tree = parseFormula(cell.formula!.formula);
      if (isProblem(tree)) throw new Refused(tree);
      const value = evaluate(tree, at, cell.formula!, result);
      if (value !== null) {
        if (!Number.isFinite(value)) throw refuse("too_large");
        result.value = value;
      }
    } catch (e) {
      if (!(e instanceof Refused)) throw e;
      result.problem = e.problem;
    }
    running.delete(cell);
    return (results[at.row]![at.col] = result);
  };

  // A cell's number, or null when it is empty or holds words.
  const read = (at: Pos, f: Formula, result: CellResult): number | null => {
    const cell = grid[at.row]![at.col]!;
    if (cell.formula) {
      const { value, problem } = resultAt(at);
      if (problem) throw new Refused(problem);
      if (value === undefined) result.empty++;
      else result.used.push(at);
      return value ?? null;
    }
    const got = readNumber(cell.text, f.lang);
    if (got.kind === "number") {
      result.used.push(at);
      return got.value;
    }
    if (got.kind === "empty") result.empty++;
    else if (
      got.kind === "words" ||
      (got.kind === "number_with_words" && f.skip)
    )
      result.words.push(at);
    else
      throw refuse(got.kind === "unreadable" ? "unreadable_number" : got.kind, {
        cells: [at],
      });
    return null;
  };

  const place = (name: string): Pos => {
    const at = findCell(grid, name);
    if (!at) throw refuse("missing_cell");
    return at;
  };

  const cellsOf = (
    node: FormulaNode,
    at: Pos,
    f: Formula,
    result: CellResult
  ): Pos[] => {
    const out: Pos[] = [];
    if (node.op === "above" || node.op === "left") {
      const above = node.op === "above";
      const title = above ? { row: 0, col: at.col } : { row: at.row, col: 0 };
      const text = grid[title.row]?.[title.col];
      if (
        text &&
        !text.formula &&
        !isYear(text.text) &&
        (above ? at.row : at.col) > 0 &&
        readNumber(text.text, f.lang).kind === "number"
      )
        result.title = title;
      const last = above ? Math.min(lastRow, at.row) : at.col;
      for (let i = 1; i < last; i++) {
        const cell = above ? { row: i, col: at.col } : { row: at.row, col: i };
        if (grid[cell.row]?.[cell.col]) out.push(cell);
      }
      return out;
    }
    if (node.op === "cell") return [place((node as { name: string }).name)];
    const { from, to } = node as { from: string; to: string };
    const [a, b] = [place(from), place(to)];
    for (let row = Math.min(a.row, b.row); row <= Math.max(a.row, b.row); row++)
      for (
        let col = Math.min(a.col, b.col);
        col <= Math.max(a.col, b.col);
        col++
      )
        if (grid[row]![col]) out.push({ row, col });
    return out;
  };

  const evaluate = (
    node: FormulaNode,
    at: Pos,
    f: Formula,
    result: CellResult
  ): number | null => {
    if (node.op === "number") return (node as { value: number }).value;
    if (node.op === "cell")
      return read(place((node as { name: string }).name), f, result);
    const args = (node as { args: FormulaNode[] }).args;
    if (OVER_CELLS.includes(node.op)) {
      const values: number[] = [];
      let filled = 0;
      for (const arg of args) {
        if (!["cell", "range", "above", "left"].includes(arg.op)) {
          const v = evaluate(arg, at, f, result);
          if (v !== null) {
            values.push(v);
            filled++;
          }
          continue;
        }
        for (const cell of cellsOf(arg, at, f, result)) {
          if (node.op === "COUNTA" && !grid[cell.row]![cell.col]!.formula) {
            // Any filled cell counts, names and dates included.
            if (grid[cell.row]![cell.col]!.text.trim()) {
              filled++;
              result.used.push(cell);
            } else result.empty++;
            continue;
          }
          const v = read(cell, f, result);
          if (v === null) continue;
          values.push(v);
          filled++;
        }
      }
      if (node.op === "COUNTA") return filled;
      if (node.op === "COUNT") return values.length;
      if (!values.length) return null;
      const sum = values.reduce((a, b) => a + b, 0);
      if (node.op === "SUM") return sum;
      if (node.op === "AVERAGE") return sum / values.length;
      return values.reduce((a, b) =>
        node.op === "MIN" ? Math.min(a, b) : Math.max(a, b)
      );
    }
    if (node.op === "IF") {
      const yes = evaluate(args[0]!, at, f, result);
      const then = yes ? args[1] : args[2];
      return then ? evaluate(then, at, f, result) : null;
    }
    const a = evaluate(args[0]!, at, f, result);
    if (node.op === "neg") return a === null ? null : 0 - a;
    if (node.op === "ABS") return a === null ? null : Math.abs(a);
    if (node.op === "ROUND") {
      const places = args[1] ? evaluate(args[1], at, f, result) : 0;
      if (
        places === null ||
        !Number.isInteger(places) ||
        places < 0 ||
        places > MAX_DECIMALS
      )
        throw refuse("syntax", { at: 0 });
      return a === null ? null : roundTo(a, places);
    }
    const seen = result.used.length;
    const b = evaluate(args[1]!, at, f, result);
    switch (node.op) {
      case "+":
      case "-":
        if (a === null && b === null) return null;
        return node.op === "+" ? (a ?? 0) + (b ?? 0) : (a ?? 0) - (b ?? 0);
      case "*":
        return a === null || b === null ? null : a * b;
      case "/":
        if (b === 0)
          throw refuse("divided_by_zero", { cells: result.used.slice(seen) });
        return a === null || b === null ? null : a / b;
    }
    // Compared as shown: 0.1 + 0.2 = 0.3.
    const [x, y] = [roundTo(a ?? 0, 10), roundTo(b ?? 0, 10)];
    const is = {
      "<": x < y,
      "<=": x <= y,
      ">": x > y,
      ">=": x >= y,
      "=": x === y,
      "<>": x !== y,
    };
    return Number(is[node.op as "<"]);
  };

  grid.forEach((cells, row) =>
    cells.forEach((cell, col) => cell.formula && resultAt({ row, col }))
  );
  return results;
}

/** What a cell shows, and what the page's Markdown keeps as its words. */
export const shownResult = (
  result: CellResult | undefined,
  f: Formula
): string =>
  !result || result.problem
    ? "—"
    : result.value === undefined
      ? ""
      : writeNumber(result.value, f.lang, f);

/** The title of a formula's link: "fr EUR 2 skip". */
export const formulaTitle = (f: Formula): string =>
  [f.lang, f.format, f.decimals, f.skip ? "skip" : ""]
    .filter((p) => p !== undefined && p !== "")
    .join(" ");

/** A formula from its link's address and title; null for another link. */
export function readFormula(
  href: string,
  title: string | null
): Formula | null {
  if (!href.startsWith("=")) return null;
  let formula = href.slice(1);
  try {
    formula = decodeURIComponent(formula);
  } catch {
    // as written
  }
  const f: Formula = { formula, lang: "en" };
  for (const word of (title ?? "").split(/\s+/)) {
    if (word === "fr" || word === "en") f.lang = word;
    else if (word === "skip") f.skip = true;
    else if (/^\d$/.test(word))
      f.decimals = Math.min(Number(word), MAX_DECIMALS);
    else if (["group", "percent", ...CURRENCIES].includes(word))
      f.format = word;
  }
  return f;
}
