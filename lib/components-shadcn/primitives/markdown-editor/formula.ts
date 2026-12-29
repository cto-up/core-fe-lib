import { Extension, Node, mergeAttributes } from "@tiptap/core";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { Fragment, Slice, type Node as PmNode } from "@tiptap/pm/model";
import {
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import { formulaOf } from "../../../markdown/table-doc";
import {
  findCell,
  shownResult,
  type CellResult,
  type Pos,
} from "../../../markdown/table-formula";
import {
  addRow,
  cellPos,
  editTable,
  endOfBody,
  tableAt,
  tableData,
  tableIn,
} from "./table-edit";

// A formula in a cell of a table (office ADR 124). The document holds the
// formula; its result is drawn, by each browser, and is never an edit.

export interface FormulaHooks {
  /** A click, Enter or typing on a result; typed says which. */
  open(pos: number, typed: boolean): void;
  /** "=" typed in an empty cell. */
  write(): void;
  words: {
    check(cells: number): string;
    problem(): string;
    skipped(cells: number): string;
    calculated(): string;
  };
}

interface Shown {
  text: string;
  problem?: boolean;
  skipped?: string;
}

// What a formula shows, for the clipboard and for a print of the document.
const shownBy = new WeakMap<PmNode, string>();

const attribute = (name: string) => ({
  default: null,
  parseHTML: (el: HTMLElement) => el.getAttribute(`data-${name}`),
  renderHTML: (attrs: Record<string, unknown>) =>
    attrs[name] === null || attrs[name] === undefined || attrs[name] === false
      ? {}
      : { [`data-${name}`]: String(attrs[name]) },
});
const cellAttributes = {
  id: attribute("id"),
  align: {
    default: null,
    parseHTML: (el: HTMLElement) =>
      /^(left|center|right)$/.exec(el.style.textAlign)?.[0] ?? null,
    renderHTML: ({ align }: Record<string, unknown>) =>
      align ? { style: `text-align: ${String(align)}` } : {},
  },
};
export const FormulaTableCell = TableCell.extend({
  addAttributes() {
    return { ...this.parent?.(), ...cellAttributes };
  },
});
export const FormulaTableHeader = TableHeader.extend({
  addAttributes() {
    return { ...this.parent?.(), ...cellAttributes };
  },
});

const showing = (
  result: CellResult | undefined,
  node: PmNode,
  words: FormulaHooks["words"]
): Shown => {
  if (result?.problem) {
    const n = result.problem.cells.length;
    const cell = ["unreadable_number", "number_with_words"].includes(
      result.problem.code
    );
    return {
      text: cell && n ? words.check(n) : words.problem(),
      problem: true,
    };
  }
  return {
    text: shownResult(result, formulaOf(node.attrs)),
    ...(result?.words.length
      ? { skipped: words.skipped(result.words.length) }
      : {}),
  };
};

export const formulaNode = (hooks: FormulaHooks) =>
  Node.create({
    name: "tableFormula",
    group: "inline",
    inline: true,
    atom: true,
    selectable: true,
    draggable: false,
    addAttributes() {
      return {
        formula: { ...attribute("formula"), default: "" },
        lang: { ...attribute("lang"), default: "en" },
        format: attribute("format"),
        decimals: {
          ...attribute("decimals"),
          parseHTML: (el) => {
            const n = el.getAttribute("data-decimals");
            return n === null ? null : Number(n);
          },
        },
        skip: {
          ...attribute("skip"),
          parseHTML: (el) => el.getAttribute("data-skip") === "true" || null,
        },
      };
    },
    parseHTML: () => [{ tag: "span[data-formula]" }],
    renderHTML: ({ HTMLAttributes, node }) => [
      "span",
      mergeAttributes(HTMLAttributes),
      shownBy.get(node) ?? "",
    ],
    renderText: ({ node }) => shownBy.get(node) ?? "",
    addNodeView() {
      return ({ decorations }) => {
        const dom = document.createElement("span");
        dom.className = "md-result";
        const draw = (list: readonly Decoration[]) => {
          const shown = list
            .map((d) => (d.spec as { shown?: Shown }).shown)
            .find(Boolean) ?? { text: "—" };
          dom.textContent = shown.text;
          dom.classList.toggle("md-result-problem", !!shown.problem);
          dom.classList.toggle("md-result-empty", !shown.text);
          dom.setAttribute("role", "button");
          dom.setAttribute(
            "aria-label",
            `${shown.text} ${hooks.words.calculated()}`.trim()
          );
          if (!shown.skipped) return;
          const mark = document.createElement("small");
          mark.textContent = shown.skipped;
          dom.append(" ", mark);
        };
        draw(decorations as unknown as Decoration[]);
        return {
          dom,
          update(node, list) {
            if (node.type.name !== "tableFormula") return false;
            draw(list as unknown as Decoration[]);
            return true;
          },
          ignoreMutation: () => true,
        };
      };
    },
  });

interface Outlined {
  outline: number[];
  set: DecorationSet;
}
export const formulaKey = new PluginKey<Outlined>("tableFormula");

/** Outlines cells (their places in the document), or none. */
export const outlineCells = (view: EditorView, cells: number[]) => {
  const now = formulaKey.getState(view.state)?.outline ?? [];
  if (now.length === cells.length && now.every((c, i) => c === cells[i]))
    return;
  view.dispatch(
    view.state.tr
      .setMeta(formulaKey, { outline: cells })
      .setMeta("addToHistory", false)
  );
};

function decorate(
  doc: PmNode,
  outline: number[],
  words: FormulaHooks["words"]
): DecorationSet {
  const out: Decoration[] = [];
  doc.descendants((table, pos) => {
    if (table.type.spec.tableRole !== "table") return !table.isTextblock;
    let data: ReturnType<typeof tableData> | undefined;
    table.forEach((row, atRow, r) =>
      row.forEach((cell, atCell, c) =>
        cell.descendants((node, at) => {
          if (node.type.name !== "tableFormula") return;
          data ??= tableData(table);
          const shown = showing(data.results[r]?.[c], node, words);
          shownBy.set(node, shown.problem ? "—" : shown.text);
          const from = pos + atRow + atCell + at + 3;
          out.push(
            Decoration.node(
              from,
              from + 1,
              {},
              { shown, key: JSON.stringify(shown) }
            )
          );
        })
      )
    );
    return false;
  });
  for (const at of outline) {
    const cell = doc.nodeAt(at);
    if (cell?.type.spec.tableRole)
      out.push(
        Decoration.node(at, at + cell.nodeSize, { class: "md-used-cell" })
      );
  }
  return DecorationSet.create(doc, out);
}

/** The formula in the caret's cell, and where it is. */
export function formulaAt(
  state: EditorState
): { pos: number; node: PmNode } | null {
  const { selection } = state;
  if (selection instanceof NodeSelection)
    return selection.node.type.name === "tableFormula"
      ? { pos: selection.from, node: selection.node }
      : null;
  const table = tableIn(state);
  if (!table?.grid[table.row]?.[table.col]?.formula) return null;
  const start = cellPos(table.node, table.pos, table);
  let found: { pos: number; node: PmNode } | null = null;
  state.doc.nodeAt(start)?.descendants((node, at) => {
    if (node.type.name === "tableFormula")
      found ??= { pos: start + 1 + at, node };
  });
  return found;
}

const isRemote = (tr: Transaction) => tr.getMeta("rebased") !== undefined;

// Moves the end of a range off a cell that was just deleted, to the nearest
// one still in the range: people think of "these rows", not of two cells.
function keepRanges(
  trs: readonly Transaction[],
  old: EditorState,
  state: EditorState
): Transaction | null {
  if (!trs.some((t) => t.docChanged) || trs.some(isRemote)) return null;
  let tr: Transaction | null = null;
  state.doc.descendants((table, pos) => {
    if (table.type.spec.tableRole !== "table") return !table.isTextblock;
    const { grid } = tableData(table);
    grid.forEach((cells, row) =>
      cells.forEach((cell, col) => {
        const formula = cell.formula?.formula;
        if (!formula?.includes(":")) return;
        const next = formula.replace(
          /#(\w+):#(\w+)/g,
          (all, a: string, b: string) => {
            const [from, to] = [
              findCell(grid, `#${a}`),
              findCell(grid, `#${b}`),
            ];
            if (from && to) return all;
            const left = cellsLeft(old, trs, a, b);
            if (!left) return all;
            tr ??= state.tr;
            const name = (at: number) => {
              const node = tr!.doc.nodeAt(at)!;
              if (node.attrs.id) return `#${node.attrs.id as string}`;
              const id = `x${Math.random().toString(36).slice(2, 9)}`;
              tr!.setNodeAttribute(at, "id", id);
              return `#${id}`;
            };
            return `${from ? `#${a}` : name(left[0]!)}:${to ? `#${b}` : name(left[left.length - 1]!)}`;
          }
        );
        if (next === formula) return;
        const start = cellPos(table, pos, { row, col });
        state.doc.nodeAt(start)!.descendants((node, at) => {
          if (node.type.name === "tableFormula")
            (tr ??= state.tr).setNodeMarkup(
              start + 1 + at,
              null,
              { ...node.attrs, formula: next },
              node.marks
            );
        });
      })
    );
    return false;
  });
  return tr;
}

// Where the cells of a range of the old document are now, without the deleted.
function cellsLeft(
  old: EditorState,
  trs: readonly Transaction[],
  a: string,
  b: string
): number[] | null {
  let out: number[] | null = null;
  old.doc.descendants((table, pos) => {
    if (out || table.type.spec.tableRole !== "table")
      return !out && !table.isTextblock;
    const { grid } = tableData(table);
    const [from, to] = [findCell(grid, `#${a}`), findCell(grid, `#${b}`)];
    if (!from || !to) return false;
    const left: number[] = [];
    for (
      let row = Math.min(from.row, to.row);
      row <= Math.max(from.row, to.row);
      row++
    )
      for (
        let col = Math.min(from.col, to.col);
        col <= Math.max(from.col, to.col);
        col++
      ) {
        let at = cellPos(table, pos, { row, col });
        const gone = trs.some((t) => {
          const mapped = t.mapping.mapResult(at);
          at = mapped.pos;
          return mapped.deletedAfter;
        });
        if (!gone) left.push(at);
      }
    if (left.length) out = left;
    return false;
  });
  return out;
}

// Pasted cells get ids of their own, and the formulas pasted with them follow.
function freshIds(slice: Slice): Slice {
  const ids = new Map<string, string>();
  const collect = (f: Fragment) =>
    f.descendants((node) => {
      if (node.type.spec.tableRole && node.attrs.id)
        ids.set(
          `#${node.attrs.id as string}`,
          `x${Math.random().toString(36).slice(2, 9)}`
        );
    });
  collect(slice.content);
  if (!ids.size) return slice;
  const change = (f: Fragment): Fragment => {
    const nodes: PmNode[] = [];
    f.forEach((node) => {
      const id = ids.get(`#${node.attrs.id as string}`);
      const attrs =
        node.type.name === "tableFormula"
          ? {
              ...node.attrs,
              formula: String(node.attrs.formula).replace(/#\w+/g, (n) =>
                ids.has(n) ? `#${ids.get(n)}` : n
              ),
            }
          : id
            ? { ...node.attrs, id }
            : node.attrs;
      nodes.push(
        node.isText
          ? node
          : node.type.create(attrs, change(node.content), node.marks)
      );
    });
    return Fragment.from(nodes);
  };
  return new Slice(change(slice.content), slice.openStart, slice.openEnd);
}

export const formulaExtension = (hooks: FormulaHooks) =>
  Extension.create({
    name: "tableFormulas",
    // Before the table's own keys: Tab in the last cell adds a row there.
    priority: 200,
    addKeyboardShortcuts() {
      const drop = () => {
        const { state } = this.editor;
        const { selection } = state;
        const at = formulaAt(state);
        if (!at || (!selection.empty && !(selection instanceof NodeSelection)))
          return false;
        this.editor.view.dispatch(
          state.tr.delete(at.pos, at.pos + at.node.nodeSize).scrollIntoView()
        );
        return true;
      };
      return {
        Backspace: drop,
        Delete: drop,
        Enter: () => {
          const at = formulaAt(this.editor.state);
          if (!at) return false;
          hooks.open(at.pos, false);
          return true;
        },
        Tab: () => {
          const { state, view } = this.editor;
          const table = tableIn(state);
          if (!table || table.col < table.grid[table.row]!.length - 1)
            return false;
          const end = endOfBody(table.grid);
          // From the last cell of the body or of a total row: a row that counts.
          if (table.row !== table.grid.length - 1 && table.row !== end)
            return false;
          return editTable(state, view.dispatch, (edit) => addRow(edit, end));
        },
      };
    },
    addProseMirrorPlugins() {
      return [
        new Plugin<Outlined>({
          key: formulaKey,
          state: {
            init: (_, state): Outlined => ({
              outline: [],
              set: decorate(state.doc, [], hooks.words),
            }),
            apply(tr, now, _old, state) {
              const meta = tr.getMeta(formulaKey) as
                | { outline: number[] }
                | undefined;
              if (!tr.docChanged && !meta) return now;
              const outline =
                meta?.outline ?? now.outline.map((p) => tr.mapping.map(p));
              return {
                outline,
                set: decorate(state.doc, outline, hooks.words),
              };
            },
          },
          appendTransaction: keepRanges,
          props: {
            decorations: (state) => formulaKey.getState(state)?.set,
            transformPasted: freshIds,
            handleClickOn(view, _pos, node, at) {
              if (node.type.name !== "tableFormula") return false;
              view.dispatch(
                view.state.tr.setSelection(
                  TextSelection.create(view.state.doc, at + 1)
                )
              );
              hooks.open(at, false);
              return true;
            },
            handleTextInput(view, from, _to, text) {
              const at = formulaAt(view.state);
              if (at) {
                // Typing beside a result would make it "607".
                hooks.open(at.pos, true);
                return true;
              }
              if (text !== "=") return false;
              const table = tableAt(view.state.doc, from);
              if (!table || table.grid[table.row]![table.col]!.text)
                return false;
              hooks.write();
              return true;
            },
          },
        }),
      ];
    },
  });

/** Places of cells in the document. */
export const placesOf = (table: { node: PmNode; pos: number }, cells: Pos[]) =>
  cells.map((c) => cellPos(table.node, table.pos, c));
