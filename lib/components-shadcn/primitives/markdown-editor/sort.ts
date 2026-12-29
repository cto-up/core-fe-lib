import { Fragment, type Node as PmNode } from "@tiptap/pm/model";
import { firstTotalRow, type Pos } from "../../../markdown/table-formula";
import { readNumber, type NumberStyle } from "../../../markdown/table-numbers";
import type { TableData, TableEdit } from "./table-edit";

export type SortKind = "number" | "date" | "text";
type Key = number | string | null;

/** A day written 2026-12-29 or 29/12/2026, as a number that sorts. */
export function dayOf(text: string): number | null {
  const iso = /^(\d{4})-(\d\d?)-(\d\d?)$/.exec(text.trim());
  const day = /^(\d\d?)[/.](\d\d?)[/.](\d{4})$/.exec(text.trim());
  const [y, m, d] = iso
    ? [iso[1], iso[2], iso[3]]
    : day
      ? [day[3], day[2], day[1]]
      : [];
  if (!y || Number(m) > 12 || Number(d) > 31) return null;
  return Number(y) * 10_000 + Number(m) * 100 + Number(d);
}

function keyOf(
  { grid, results }: TableData,
  { row, col }: Pos,
  kind: SortKind,
  lang: NumberStyle
): Key {
  const cell = grid[row]![col];
  const text = cell?.text.trim() ?? "";
  if (kind === "date") return dayOf(text);
  if (cell?.formula) {
    const value = results[row]![col]?.value ?? null;
    return kind === "number" ? value : value === null ? null : String(value);
  }
  if (kind === "text") return text || null;
  const read = readNumber(text, lang);
  return "value" in read ? read.value : null;
}

/** What most of a column holds, which is what its order is about. */
export function sortKind(
  data: TableData,
  col: number,
  lang: NumberStyle
): SortKind {
  const count = { number: 0, date: 0, text: 0 };
  for (let row = 1; row < firstTotalRow(data.grid); row++) {
    const cell = data.grid[row]![col];
    if (!cell || (!cell.formula && !cell.text.trim())) continue;
    if (dayOf(cell.text) !== null) count.date++;
    else if (keyOf(data, { row, col }, "number", lang) !== null) count.number++;
    else count.text++;
  }
  return (Object.keys(count) as SortKind[]).reduce((a, b) =>
    count[b] > count[a] ? b : a
  );
}

/** The body's rows in order: empty cells last, equal ones as they were. */
export function sortedRows(
  data: TableData,
  col: number,
  down: boolean,
  lang: NumberStyle
): number[] {
  const kind = sortKind(data, col, lang);
  const words = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
  });
  const rows: { row: number; key: Key; text: string }[] = [];
  for (let row = 1; row < firstTotalRow(data.grid); row++)
    rows.push({
      row,
      key: keyOf(data, { row, col }, kind, lang),
      text: data.grid[row]![col]?.text.trim() ?? "",
    });
  // What is of another kind than its column goes after it, empty cells last.
  const rank = (r: { key: Key; text: string }) =>
    r.key !== null ? 0 : r.text ? 1 : 2;
  return rows
    .sort((a, b) => {
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      if (a.key === null || b.key === null)
        return words.compare(a.text, b.text);
      const by =
        typeof a.key === "number" && typeof b.key === "number"
          ? a.key - b.key
          : words.compare(String(a.key), String(b.key));
      return down ? -by : by;
    })
    .map((r) => r.row);
}

export function sortRows(
  edit: TableEdit,
  col: number,
  down: boolean,
  lang: NumberStyle
) {
  const order = sortedRows(edit, col, down, lang);
  if (order.every((row, i) => row === i + 1)) return;
  const rows: PmNode[] = order.map((row) => edit.node.child(row));
  const from = edit.at({ row: 1, col: 0 }) - 1;
  const size = rows.reduce((n, r) => n + r.nodeSize, 0);
  edit.tr.replaceWith(from, from + size, Fragment.from(rows));
  edit.caret({ row: 1, col });
}
