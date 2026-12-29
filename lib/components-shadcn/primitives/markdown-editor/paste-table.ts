import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { MAX_TABLE_CELLS } from "../../../markdown/table-formula";
import {
  addTitles,
  areTitles,
  editTable,
  tableIn,
  TableEdit,
  useTitles,
} from "./table-edit";

export const MAX_PASTED_CELLS = MAX_TABLE_CELLS;

const words = (el: Element): string => {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll("br, p + p, div + div").forEach((b) => b.before(" "));
  copy.querySelectorAll("style, script").forEach((b) => b.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
};

function fromHtml(html: string): string[][] | null {
  // What the editor copied itself keeps its formulas: ProseMirror pastes it.
  if (!html || /data-pm-slice/.test(html)) return null;
  const { body } = new DOMParser().parseFromString(html, "text/html");
  body
    .querySelectorAll("style, script, meta, title")
    .forEach((el) => el.remove());
  const tables = body.querySelectorAll("table");
  if (tables.length !== 1) return null;
  const table = tables[0]!;
  const beside = body.cloneNode(true) as HTMLElement;
  beside.querySelector("table")!.remove();
  if (beside.textContent?.trim()) return null;
  return [...table.rows].map((row) =>
    [...row.cells].flatMap((cell) => [
      words(cell),
      ...Array.from({ length: Math.min(cell.colSpan, 50) - 1 }, () => ""),
    ])
  );
}

/** Cells as a spreadsheet writes them in plain text: tabs between them, and
 * quotes round one that holds a line break. */
export function fromTabs(text: string): string[][] | null {
  if (!text.includes("\t")) return null;
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  const source = text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
  for (let i = 0; i <= source.length; i++) {
    const c = source[i];
    if (quoted && c === '"' && source[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (c === '"' && (quoted || !cell)) quoted = !quoted;
    else if (c === undefined || (!quoted && (c === "\t" || c === "\n"))) {
      rows[rows.length - 1]!.push(cell.replace(/\s+/g, " ").trim());
      cell = "";
      if (c === "\n") rows.push([]);
    } else cell += c;
  }
  return rows;
}

/** The cells on a clipboard, or null when it holds something else. */
export function pastedCells(data: DataTransfer | null): string[][] | null {
  if (!data) return null;
  const html = data.getData("text/html");
  if (/data-pm-slice/.test(html)) return null;
  const rows =
    fromHtml(html) ??
    (html && !/<table/i.test(html)
      ? null
      : fromTabs(data.getData("text/plain")));
  if (!rows) return null;
  while (rows.length && rows[rows.length - 1]!.every((c) => !c)) rows.pop();
  const width = Math.max(0, ...rows.map((r) => r.length));
  if (rows.length * width < 2) return null;
  return rows.map((r) => [
    ...r,
    ...Array.from({ length: width - r.length }, () => ""),
  ]);
}

/** Cells as a table: their first row as titles, or an empty one over them. */
export function asTable(rows: string[][]): {
  rows: string[][];
  titles: boolean;
} {
  const titles = rows.length > 1 && areTitles(rows[0]!);
  return { rows: titles ? rows : [rows[0]!.map(() => ""), ...rows], titles };
}

/** Fills a table from a cell, and makes it larger when it must be. */
export function fillCells(
  edit: TableEdit,
  at: { row: number; col: number },
  rows: string[][]
) {
  while (edit.width < at.col + rows[0]!.length) edit.insertColumn(edit.width);
  while (edit.node.childCount < at.row + rows.length)
    edit.insertRow(edit.node.childCount);
  rows.forEach((cells, r) =>
    cells.forEach((text, c) =>
      edit.setCell({ row: at.row + r, col: at.col + c }, { text })
    )
  );
  edit.caret({
    row: at.row + rows.length - 1,
    col: at.col + rows[0]!.length - 1,
  });
}

export interface PasteHooks {
  tooLarge(size: number, limit: number): void;
  /** Cells became a table; other: takes the first row the other way. */
  done(rows: number, titles: boolean, other: () => void): void;
}

/** Cells copied from a spreadsheet become a table, or fill the one the caret
 * is in. */
export const pasteTables = (hooks: PasteHooks) =>
  Extension.create({
    name: "pasteTables",
    // Before the images: a spreadsheet adds a picture of its cells.
    priority: 300,
    addProseMirrorPlugins: () => [
      new Plugin({
        props: {
          handlePaste(view, event) {
            const { state } = view;
            const { $from } = state.selection;
            const cells = pastedCells(event.clipboardData);
            if (!cells || $from.parent.type.spec.code) return false;
            const size = cells.length * cells[0]!.length;
            if (size > MAX_PASTED_CELLS) {
              hooks.tooLarge(size, MAX_PASTED_CELLS);
              return true;
            }
            if (tableIn(state))
              return editTable(state, view.dispatch, (edit, at) =>
                fillCells(edit, at, cells)
              );
            const { table, tableRow, tableCell, tableHeader, paragraph } =
              state.schema.nodes;
            const { rows, titles } = asTable(cells);
            const node = table!.create(
              null,
              rows.map((row, r) =>
                tableRow!.create(
                  null,
                  row.map((text) =>
                    (r ? tableCell! : tableHeader!).create(
                      null,
                      paragraph!.create(
                        null,
                        text ? state.schema.text(text) : null
                      )
                    )
                  )
                )
              )
            );
            const top = $from.depth ? $from.after(1) : state.selection.to;
            const empty = $from.depth === 1 && !$from.parent.content.size;
            const at = empty ? $from.before(1) : top;
            const tr = empty
              ? state.tr.replaceWith(at, $from.after(1), node)
              : state.tr.insert(at, node);
            // A line to go on writing under a table that ends the page.
            if (at + node.nodeSize >= tr.doc.content.size)
              tr.insert(at + node.nodeSize, paragraph!.create());
            const last = { row: rows.length - 1, col: rows[0]!.length - 1 };
            new TableEdit(tr, at).caret(last);
            view.dispatch(tr.scrollIntoView());
            hooks.done(cells.length, titles, () =>
              editTable(view.state, view.dispatch, (edit) =>
                titles ? addTitles(edit) : useTitles(edit)
              )
            );
            return true;
          },
        },
      }),
    ],
  });
