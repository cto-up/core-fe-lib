import {
  MAX_FORMULA_LENGTH,
  cellName,
  findCell,
  holds,
  isProblem,
  parseFormula,
  renameCells,
  type Cell,
  type CellResult,
  type Formula,
  type FormulaNode,
  type FormulaProblem,
  type Pos,
} from "../../../markdown/table-formula";
import { placed } from "../../../markdown/table-doc";
import type { NumberStyle } from "../../../markdown/table-numbers";

type T = (
  key: string,
  named?: Record<string, unknown>,
  plural?: number
) => string;

/** The name people give a column: its title, else "Column 2". */
export const columnName = (grid: Cell[][], col: number, t: T) =>
  grid[0]?.[col]?.text.trim() || t("editor.table.column", { n: col + 1 });

const TOTAL_WORDS: Record<string, string> = {
  SUM: "sum",
  AVERAGE: "average",
  MIN: "min",
  MAX: "max",
  COUNT: "count",
  COUNTA: "count",
};
const SIGN: Record<string, string> = { "*": "×", "/": "÷", "-": "−", "+": "+" };

const overOne = (node: FormulaNode): "above" | "left" | null => {
  if (!("args" in node) || !TOTAL_WORDS[node.op] || node.args.length !== 1)
    return null;
  const { op } = node.args[0]!;
  return op === "above" || op === "left" ? op : null;
};

function inWords(
  node: FormulaNode,
  at: Pos,
  grid: Cell[][],
  t: T,
  lang: NumberStyle
): string | null {
  if (node.op === "number") {
    const text = String((node as { value: number }).value);
    return lang === "fr" ? text.replace(".", ",") : text;
  }
  if (node.op === "cell") {
    const cell = findCell(grid, (node as { name: string }).name);
    if (!cell) return null;
    if (cell.row === at.row) return columnName(grid, cell.col, t);
    const f = grid[cell.row]![cell.col]!.formula;
    const tree = f && parseFormula(f.formula);
    if (tree && !isProblem(tree) && overOne(tree) === "above")
      return totalWords(tree, cell, grid, t);
    return t("editor.table.cellOf", {
      column: columnName(grid, cell.col, t),
      row: cell.row + 1,
    });
  }
  if (overOne(node)) return totalWords(node, at, grid, t);
  if (!("args" in node) || !SIGN[node.op] || node.args.length !== 2)
    return null;
  const [a, b] = node.args.map((n) => inWords(n, at, grid, t, lang));
  if (!a || !b) return null;
  const low = (n: FormulaNode) => n.op === "+" || n.op === "-";
  const wrap = (n: FormulaNode, words: string) =>
    low(n) && !(node.op === "+" || (node.op === "-" && n === node.args[0]))
      ? `(${words})`
      : words;
  return `${wrap(node.args[0]!, a)} ${SIGN[node.op]} ${wrap(node.args[1]!, b)}`;
}

function totalWords(node: FormulaNode, at: Pos, grid: Cell[][], t: T) {
  const kind = TOTAL_WORDS[node.op]!;
  return overOne(node) === "left"
    ? t(`editor.table.rowOf.${kind}`)
    : t(`editor.table.of.${kind}`, { column: columnName(grid, at.col, t) });
}

/** Where a result comes from: "Total of Price, 3 rows, 1 empty". */
export function explain(
  f: Formula,
  at: Pos,
  grid: Cell[][],
  result: CellResult,
  t: T
): string {
  const tree = parseFormula(f.formula);
  const words = isProblem(tree) ? null : inWords(tree, at, grid, t, f.lang);
  const parts = [
    words && words.length < 120
      ? words
      : `=${toLocal(placed(f.formula, grid), f.lang)}`,
  ];
  if (!isProblem(tree) && overOne(tree)) {
    if (holds(tree, "above"))
      parts.push(
        t("editor.table.rows", { n: result.used.length }, result.used.length)
      );
    if (result.empty)
      parts.push(
        t("editor.table.emptyCells", { n: result.empty }, result.empty)
      );
    if (result.words.length)
      parts.push(
        t(
          "editor.table.wordCells",
          { n: result.words.length },
          result.words.length
        )
      );
  }
  return parts.join(", ");
}

/** A problem in words; the texts of its cells help to say it. */
export function problemWords(p: FormulaProblem, grid: Cell[][], t: T): string {
  const cell = p.cells[0];
  const text = cell ? grid[cell.row]?.[cell.col]?.text.trim() : "";
  const more = {
    text,
    column: cell ? columnName(grid, cell.col, t) : "",
    size: p.size?.toLocaleString() ?? "",
    limit: (p.limit ?? MAX_FORMULA_LENGTH).toLocaleString(),
  };
  if (p.code === "divided_by_zero" && !cell)
    return t("editor.table.problem.divided_by_nothing");
  if (p.code === "too_large" && !p.size)
    return t("editor.table.problem.too_large_number");
  return t(`editor.table.problem.${p.code}`, more);
}

// ---- formulas as people type them, in English or in French

const FRENCH: Record<string, string> = {
  SOMME: "SUM",
  MOYENNE: "AVERAGE",
  NB: "COUNT",
  NBVAL: "COUNTA",
  ARRONDI: "ROUND",
  SI: "IF",
};
const ENGLISH = Object.fromEntries(
  Object.entries(FRENCH).map(([fr, en]) => [en, fr])
);

export const functionName = (name: string, lang: NumberStyle) =>
  lang === "fr" ? (ENGLISH[name] ?? name) : name;

export function toLocal(formula: string, lang: NumberStyle): string {
  if (lang === "en") return formula;
  return formula
    .replace(/,/g, ";")
    .replace(/(\d)\.(\d)/g, "$1,$2")
    .replace(/\b[A-Z]+(?=\()/g, (n) => functionName(n, "fr"));
}

/** A formula as typed, in either language, as the page keeps it. */
export function fromLocal(typed: string, lang: NumberStyle): string {
  let text = typed
    .trim()
    .replace(/^=/, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-");
  const points = text.includes(";");
  // Without ";" a comma parts the cells of a function; elsewhere, in French,
  // it is a decimal one.
  let depth = 0;
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === "(") depth++;
    if (c === ")") depth--;
    const between =
      /\d/.test(text[i - 1] ?? "") && /\d/.test(text[i + 1] ?? "");
    out +=
      c === ";"
        ? ","
        : c === "," && between && (points || (lang === "fr" && depth === 0))
          ? "."
          : c;
  }
  text = out.replace(
    /\b[A-Za-z]+(?=\s*\()/g,
    (n) => FRENCH[n.toUpperCase()] ?? n.toUpperCase()
  );
  return renameCells(text, (n) => n);
}

export { cellName };
