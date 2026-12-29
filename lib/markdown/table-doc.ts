/**
 * A page's table as an editor document holds it, and as the calculator reads
 * it. In a document a formula names cells by id (#b2), so two people who add
 * rows at once keep the right cells; Markdown names them by place (B2).
 */
import type { JSONContent } from "@tiptap/core";
import {
  calculate,
  cellName,
  findCell,
  formulaTitle,
  renameCells,
  shownResult,
  type Cell,
  type Formula,
} from "./table-formula";

/** The name of a cell that is gone: a formula with it is a problem. */
export const GONE = "#gone";

const wordsIn = (node: JSONContent): string =>
  node.type === "hardBreak"
    ? " "
    : (node.text ?? (node.content ?? []).map(wordsIn).join(""));

const formulaIn = (node: JSONContent): JSONContent | undefined =>
  node.type === "tableFormula"
    ? node
    : (node.content ?? []).map(formulaIn).find(Boolean);

/** The formula that a tableFormula's attributes hold, without what is unset. */
export function formulaOf(attrs: Record<string, unknown> = {}): Formula {
  const { formula, lang, format, decimals, skip } = attrs as unknown as Formula;
  return {
    formula: String(formula ?? ""),
    lang: lang === "fr" ? "fr" : "en",
    ...(format ? { format } : {}),
    ...(typeof decimals === "number" ? { decimals } : {}),
    ...(skip ? { skip } : {}),
  };
}

export function gridOfTable(table: JSONContent): Cell[][] {
  return (table.content ?? []).map((row) =>
    (row.content ?? []).map((cell): Cell => {
      const formula = formulaIn(cell);
      const id = cell.attrs?.id;
      return {
        text: (cell.content ?? []).map(wordsIn).join(" "),
        ...(typeof id === "string" ? { id } : {}),
        ...(formula ? { formula: formulaOf(formula.attrs) } : {}),
      };
    })
  );
}

export const placed = (formula: string, grid: Cell[][]) =>
  renameCells(formula, (name) => {
    const at = findCell(grid, name);
    return at ? cellName(at) : GONE;
  });

/** A table's rows, its formulas with their place names and their results. */
export function tableRows(table: JSONContent): JSONContent[] {
  const rows = table.content ?? [];
  if (!formulaIn(table)) return rows;
  const grid = gridOfTable(table);
  const results = calculate(grid);
  return rows.map((row, r) => ({
    ...row,
    content: (row.content ?? []).map((cell, c) => {
      const f = grid[r]![c]!.formula;
      if (!f) return cell;
      const fill = (node: JSONContent): JSONContent =>
        node.type === "tableFormula"
          ? {
              ...node,
              attrs: { ...f, formula: placed(f.formula, grid) },
              text: shownResult(results[r]![c], f),
            }
          : node.content
            ? { ...node, content: node.content.map(fill) }
            : node;
      return fill(cell);
    }),
  }));
}

/** [60](=SUM(ABOVE) "en"); outside a table there is nothing to calculate. */
export function formulaText(node: JSONContent): string {
  const f = formulaOf(node.attrs);
  const address = f.formula.replace(/\s+/g, "");
  return `[${node.text ?? "—"}](=${address} "${formulaTitle(f)}")`;
}

/** Gives an id to each cell that a formula read from Markdown names. The ids
 * are the places, so that everyone who reads the same text gets the same. */
export function linkCells(table: JSONContent) {
  if (!formulaIn(table)) return;
  const grid = gridOfTable(table);
  const visit = (node: JSONContent) => {
    if (node.type === "tableFormula") {
      const f = formulaOf(node.attrs);
      node.attrs = {
        ...f,
        formula: renameCells(f.formula, (name) => {
          const at = findCell(grid, name);
          if (!at) return GONE;
          const cell = table.content![at.row]!.content![at.col]!;
          const id = cellName(at).toLowerCase();
          cell.attrs = { ...cell.attrs, id };
          return `#${id}`;
        }),
      };
    }
    node.content?.forEach(visit);
  };
  visit(table);
}
