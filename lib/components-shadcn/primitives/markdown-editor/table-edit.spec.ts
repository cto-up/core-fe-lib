// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { createI18n } from "vue-i18n";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { fromMarkdown, toMarkdown } from "../../../markdown";
import { MAX_OPERATIONS } from "../../../markdown/table-formula";
import editorMessages from "../../i18n/en-US/editor";
import {
  FormulaTableCell,
  FormulaTableHeader,
  formulaExtension,
  formulaNode,
  type FormulaHooks,
} from "./formula";
import * as edits from "./table-edit";
import FormulaField from "./FormulaField.vue";
import { asTable, fillCells, fromTabs, pastedCells } from "./paste-table";
import { dayOf, sortKind, sortRows, sortedRows } from "./sort";
import { explain, fromLocal, problemWords, toLocal } from "./table-words";

let editor: Editor;
const hooks: FormulaHooks = {
  open: vi.fn(),
  write: vi.fn(),
  words: {
    check: (n) => `Check ${n}`,
    problem: () => "Problem",
    skipped: (n) => `${n} skipped`,
    calculated: () => "calculated",
  },
};
afterEach(() => {
  editor?.destroy();
  vi.clearAllMocks();
});

const md = (...rows: string[]) => {
  const [head, ...body] = rows;
  const n = head!.split("|").length;
  return [head, Array(n).fill("---").join(" | "), ...body]
    .map((r) => `| ${r!.trim()} |`)
    .join("\n");
};
function open(markdown: string, caret?: [number, number]) {
  editor = new Editor({
    element: document.body.appendChild(document.createElement("div")),
    content: fromMarkdown(markdown),
    extensions: [
      StarterKit,
      Table,
      TableRow,
      FormulaTableCell,
      FormulaTableHeader,
      formulaNode(hooks),
      formulaExtension(hooks),
    ],
  });
  if (caret) put(...caret);
}
const table = () => edits.tableAt(editor.state.doc, 3)!;
const put = (row: number, col: number) => {
  const at = edits.cellPos(table().node, table().pos, { row, col });
  editor.commands.setTextSelection(at + 2);
};
const edit = (change: Parameters<typeof edits.editTable>[2]) =>
  edits.editTable(editor.state, editor.view.dispatch, change);
const text = () => toMarkdown(editor.getJSON());
/** The table's cells as shown: results without their formula. */
const cells = () =>
  text()
    .split("\n")
    .filter((_, i) => i !== 1)
    .map((r) =>
      r
        .slice(2, -2)
        .split(" | ")
        .map((c) =>
          c
            .replace(/\[([^\]]*)\]\(=.*\)/, "$1")
            .replace(/\*\*/g, "")
            .trim()
        )
    );
const shown = () =>
  [...editor.view.dom.querySelectorAll(".md-result")].map((e) => e.textContent);
const PRICES = md("Item | Price", "a | 10", "b | 20", "c | 30");

describe("a result in the page", () => {
  it("follows every change without an edit of its own", () => {
    open(PRICES, [2, 1]);
    edit((e) => void edits.addTotal(e, 1, "sum", "en", "Total"));
    expect(shown()).toEqual(["60"]);
    const updates = vi.fn();
    editor.on(
      "transaction",
      ({ transaction }) => transaction.docChanged && updates()
    );
    put(2, 1);
    editor.commands.insertContent("5");
    expect(shown()).toEqual(["560"]);
    expect(updates).toHaveBeenCalledTimes(1);
  });

  it("is not typed over: typing opens it, Backspace removes it, undo brings it back", () => {
    open(md("P", "10", '[1](=SUM(ABOVE) "en")'), [2, 0]);
    const { view } = editor;
    const typed = (t: string) =>
      view.someProp("handleTextInput", (f) =>
        f(
          view,
          view.state.selection.from,
          view.state.selection.to,
          t,
          () => view.state.tr
        )
      );
    expect(typed("7")).toBe(true);
    expect(hooks.open).toHaveBeenCalledWith(expect.any(Number), true);
    editor.commands.keyboardShortcut("Backspace");
    expect(cells()).toEqual([["P"], ["10"], [""]]);
    expect(typed("=")).toBe(true);
    expect(hooks.write).toHaveBeenCalled();
    editor.commands.undo();
    expect(shown()).toEqual(["10"]);
  });

  it("copies with its value, and pasted cells refer to each other", () => {
    open(md("A | B", '2 | [0](=A2*2 "en")'));
    const { view } = editor;
    const html = view.serializeForClipboard(
      editor.state.doc.slice(0, editor.state.doc.content.size)
    ).dom;
    expect(html.querySelector("[data-formula]")?.textContent).toBe("4");
    editor.commands.insertContentAt(editor.state.doc.content.size, {
      type: "paragraph",
    });
    editor.commands.setTextSelection(editor.state.doc.content.size - 1);
    view.pasteHTML(html.innerHTML);
    const [first, second] = editor
      .getJSON()
      .content!.filter((n) => n.type === "table");
    const id = (t: typeof first) =>
      t!.content![1]!.content![0]!.attrs!.id as string;
    expect(id(second)).not.toBe(id(first));
    expect(JSON.stringify(second)).toContain(`#${id(second)}*2`);
    expect(shown()).toEqual(["4", "4"]);
  });

  it("keeps a range when the cell at its end is deleted, and says a lone one is gone", () => {
    open(
      md(
        "P | Q",
        "10 | ",
        "20 | ",
        "30 | ",
        '[1](=SUM(A2:A4) "en") | [1](=A4 "en")'
      ),
      [3, 0]
    );
    expect(shown()).toEqual(["60", "30"]);
    edit((e) => e.deleteRow(3));
    expect(shown()).toEqual(["30", "Problem"]);
    expect(text()).toContain('[30](=SUM(A2:A3) "en")');
    editor.commands.undo();
    expect(shown()).toEqual(["60", "30"]);
  });
});

describe("every action", () => {
  type Change = Parameters<typeof edits.editTable>[2];
  const actions: Record<string, Change> = {
    total: (e) => void edits.addTotal(e, 0, "sum", "en", "Total"),
    "total of each row": (e) => edits.addRowTotals(e, "en", "Total"),
    "calculated column": (e) =>
      edits.addColumn(
        e,
        { left: { col: 0 }, op: "+", right: { col: 1 } },
        "Sum",
        "en"
      ),
    format: (e) => edits.setFormat(e, 0, { format: "EUR", decimals: 2 }, "en"),
    "way of writing numbers": (e) => edits.setStyle(e, "fr"),
    sort: (e) => sortRows(e, 0, true, "en"),
    "add a row": (e) => edits.addRow(e, 2),
    "copy a row": (e) => edits.copyRow(e, 1),
    "copy a column": (e) => edits.copyColumn(e, 0),
    "move a row": (e) => edits.moveRow(e, 1, 2),
    "move a column": (e) => edits.moveColumn(e, 0, 1),
    paste: (e, at) => fillCells(e, at, [["7", "8"]]),
  };
  it.each(Object.entries(actions))("%s: one undo, one redo", (_, change) => {
    open(
      md("A | B", "1 | 2", "3 | 4", '[1](=SUM(ABOVE) "en") | [1](=B2*2 "en")'),
      [1, 0]
    );
    const before = text();
    edit(change);
    const after = text();
    expect(after).not.toBe(before);
    editor.commands.undo();
    expect(text()).toBe(before);
    editor.commands.redo();
    expect(text()).toBe(after);
  });
});

it("a formula over the limit is refused with the limit, and stays as typed", async () => {
  open(PRICES, [1, 1]);
  const w = mount(FormulaField, {
    props: {
      table: table(),
      at: { row: 1, col: 1 },
      base: { lang: "en" },
      look: "en",
      dom: editor.view.dom as HTMLElement,
      cellRect: () => null,
    },
    global: {
      plugins: [
        createI18n({
          legacy: false,
          locale: "en",
          messages: { en: { editor: editorMessages } },
        }),
      ],
    },
  });
  const part = <T extends HTMLElement>(name: string) =>
    document.querySelector<T>(`[data-test="md-formula-${name}"]`)!;
  const input = part<HTMLInputElement>("input");
  const type = async (formula: string) => {
    input.value = formula;
    input.dispatchEvent(new Event("input"));
    await nextTick();
  };
  await type("=1" + "+1".repeat(MAX_OPERATIONS));
  expect(part<HTMLButtonElement>("save").disabled).toBe(false);
  const over = "=1" + "+1".repeat(MAX_OPERATIONS + 1);
  await type(over);
  expect(part<HTMLButtonElement>("save").disabled).toBe(true);
  expect(part("result").textContent).toContain(String(MAX_OPERATIONS));
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
  expect(w.emitted("save")).toBeUndefined();
  expect(input.value).toBe(over);
  w.unmount();
});

describe("totals", () => {
  it("adds one row of totals, and uses it for the next column", () => {
    open(md("Item | Qty | Price", "a | 2 | €10.50", "b | 3 | €20"), [1, 1]);
    edit((e) => void edits.addTotal(e, 2, "sum", "en", "Total"));
    edit((e) => void edits.addTotal(e, 1, "sum", "en", "Total"));
    expect(cells().slice(3)).toEqual([["Total", "5", "€30.50"]]);
    edit((e) => void edits.addTotal(e, 1, "average", "en", "Average"));
    expect(cells().at(-1)).toEqual(["Average", "2.5", ""]);
    editor.commands.undo();
    expect(cells()).toHaveLength(4);
    expect(text()).toContain("**Total**");
  });

  it("puts its word beside a total of the first column", () => {
    open(md("P | Note", "10 | "), [1, 0]);
    edit((e) => void edits.addTotal(e, 0, "sum", "en", "Total"));
    expect(cells().at(-1)).toEqual(["10", "Total"]);
  });

  it("says what is left of an amount, under the total it follows", () => {
    open(PRICES, [1, 1]);
    edit(
      (e) =>
        void edits.addLeft(e, 1, 500, "en", {
          total: "Total",
          left: "Left of 500",
        })
    );
    expect(cells().slice(4)).toEqual([
      ["Total", "60"],
      ["Left of 500", "440"],
    ]);
    edit((e) => void edits.addTotal(e, 1, "average", "en", "Average"));
    expect(cells().slice(4)).toEqual([
      ["Total", "60"],
      ["Average", "20"],
      ["Left of 500", "440"],
    ]);
  });

  it("previews every total and counts names", () => {
    open(PRICES);
    const show = (kind: edits.TotalKind, col = 1) =>
      edits.previewTotal(table().grid, col, kind, "en").result.value;
    expect([
      show("sum"),
      show("average"),
      show("min"),
      show("max"),
      show("count"),
    ]).toEqual([60, 20, 10, 30, 3]);
    expect(show("count", 0)).toBe(3);
    expect(edits.numbersIn(table(), 0, "en")).toBe(0);
  });

  it("totals rows in a new column, or in an empty last one", () => {
    open(md("Item | Jan | Feb", "a | 1 | 2", "b | 3 | 4"), [1, 1]);
    edit((e) => void edits.addTotal(e, 1, "sum", "en", "Total"));
    edit((e) => edits.addRowTotals(e, "en", "Total"));
    expect(cells()).toEqual([
      ["Item", "Jan", "Feb", "Total"],
      ["a", "1", "2", "3"],
      ["b", "3", "4", "7"],
      ["Total", "4", "", "10"],
    ]);
  });

  it("counts the first row once it has titles over it", () => {
    open(md("10", "20", "30"), [1, 0]);
    edit((e) => void edits.addTotal(e, 0, "sum", "en", "Total"));
    expect(shown()).toEqual(["50"]);
    edit((e) => edits.addTitles(e));
    expect(shown()).toEqual(["60"]);
    edit((e) => edits.useTitles(e));
    expect(shown()).toEqual(["50"]);
  });
});

describe("a column calculated from others", () => {
  const SPEC: edits.ColumnSpec = {
    left: { col: 1 },
    op: "*",
    right: { col: 2 },
  };
  const QUOTE = md(
    "Item | Qty | Price",
    "a | 2 | 10 €",
    "b | 3 | 5 €",
    "c |  | 4 €"
  );

  it("fills every row and its total, and a new row calculates by itself", () => {
    open(QUOTE, [1, 1]);
    edit((e) => void edits.addTotal(e, 2, "sum", "fr", "Total"));
    edit((e) => edits.addColumn(e, SPEC, "Amount", "fr"));
    expect(cells().map((r) => r[3])).toEqual([
      "Amount",
      "20\u00a0€",
      "15\u00a0€",
      "",
      "35\u00a0€",
    ]);
    edit((e) => edits.addRow(e, 2));
    expect(cells()[2]).toEqual(["", "", "", ""]);
    put(2, 1);
    editor.commands.insertContent("4");
    put(2, 2);
    editor.commands.insertContent("5");
    expect(cells()[2]![3]).toBe("20\u00a0€");
    expect(cells().at(-1)![3]).toBe("55\u00a0€");
    editor.commands.undo();
  });

  it("previews, is read back and changes for every row at once", () => {
    open(QUOTE, [1, 1]);
    expect(edits.previewColumn(SPEC, table().grid, "en")).toMatchObject({
      row: 1,
      result: { value: 20 },
    });
    edit((e) => edits.addColumn(e, SPEC, "Amount", "en"));
    const { grid } = table();
    expect(edits.specOf(grid[2]![3]!.formula!.formula, 2, grid)).toEqual(SPEC);
    edit((e) =>
      edits.changeColumn(
        e,
        { row: 2, col: 3 },
        { ...SPEC, op: "+" },
        "Sum",
        "en"
      )
    );
    expect(cells().map((r) => r[3])).toEqual(["Sum", "€12", "€8", "€4"]);
    editor.commands.undo();
    expect(cells().map((r) => r[3])).toEqual(["Amount", "€20", "€15", ""]);
  });

  it("takes a part of a hundred, written 20 or 20%", () => {
    for (const [rate, left] of [
      ["20%", { col: 1 }],
      ["20", { col: 1 }],
      ["x", { value: 20 }],
    ] as const) {
      open(md("Item | Rate | Price", `a | ${rate} | 50`), [1, 1]);
      edit((e) =>
        edits.addColumn(e, { left, op: "%", right: { col: 2 } }, "Tax", "en")
      );
      expect(cells()[1]![3]).toBe("10");
      editor.destroy();
    }
  });

  it("Tab in the last cell of a total row adds a row over it", () => {
    open(QUOTE, [1, 1]);
    edit((e) => void edits.addTotal(e, 2, "sum", "en", "Total"));
    put(4, 2);
    const key = new KeyboardEvent("keydown", { key: "Tab" });
    editor.view.someProp("handleKeyDown", (f) => f(editor.view, key));
    expect(cells().map((r) => r[0])).toEqual([
      "Item",
      "a",
      "b",
      "c",
      "",
      "Total",
    ]);
    expect(edits.tableIn(editor.state)!.row).toBe(4);
  });
});

describe("rows and columns", () => {
  const T = md(
    "Item | A | B",
    '1 | 5 | [0](=B2*2 "en")',
    '2 | 6 | [0](=B3*2 "en")',
    '3 | 7 | [0](=B4*2 "en")',
    '**Total** |  | [0](=SUM(ABOVE) "en")'
  );
  const col = (n: number) => cells().map((r) => r[n]);

  it("move and copy with their results, titles first and totals last", () => {
    open(T, [1, 1]);
    edit((e) => edits.moveRow(e, 3, 1));
    expect(col(2)).toEqual(["B", "14", "10", "12", "36"]);
    edit((e) => edits.moveRow(e, 1, 0));
    edit((e) => edits.moveRow(e, 1, 4));
    expect(col(0)).toEqual(["Item", "3", "1", "2", "Total"].map((c) => c));
    edit((e) => edits.copyRow(e, 1));
    expect(col(2)).toEqual(["B", "14", "14", "10", "12", "50"]);
    put(2, 1);
    editor.commands.insertContent("0");
    expect(new Set(col(2))).toContain("14");
    expect(col(2)[1]).toBe("14");
    edit((e) => edits.moveColumn(e, 1, 2));
    expect(cells()[0]).toEqual(["Item", "B", "A"]);
    expect(col(1)[1]).toBe("14");
    edit((e) => edits.copyColumn(e, 1));
    expect(col(2)).toEqual(col(1));
  });

  it("sort with their results, a total staying last", () => {
    open(
      md(
        "Item | Price",
        "B | 30",
        "A | 9",
        "D | ",
        "é | 100",
        "C | 9",
        "e | x"
      ),
      [1, 1]
    );
    edit((e) => void edits.addTotal(e, 1, "sum", "en", "Total"));
    edit((e) => sortRows(e, 1, true, "en"));
    expect(cells().map((r) => r[0])).toEqual([
      "Item",
      "é",
      "B",
      "A",
      "C",
      "e",
      "D",
      "Total",
    ]);
    editor.commands.undo();
    expect(cells()[1]![0]).toBe("B");
    edit((e) => sortRows(e, 0, false, "en"));
    expect(cells().map((r) => r[0])).toEqual([
      "Item",
      "A",
      "B",
      "C",
      "D",
      "é",
      "e",
      "Total",
    ]);
  });

  it("sort by day, however it is written", () => {
    open(md("Day", "2/1/2027", "2026-12-29", "31/12/2026"));
    expect(sortKind(table(), 0, "en")).toBe("date");
    expect(sortedRows(table(), 0, false, "en")).toEqual([2, 3, 1]);
    expect(dayOf("31/13/2026")).toBeNull();
  });
});

describe("numbers", () => {
  it("are written as money without losing a typed digit", () => {
    open(md("Price", "1200", "80,5", "80,456", "n/a"), [1, 0]);
    edit((e) => void edits.addTotal(e, 0, "sum", "fr", "Total"));
    edit((e) => edits.setFormat(e, 0, { format: "EUR", decimals: 2 }, "fr"));
    expect(cells().map((r) => r[0])).toEqual([
      "Price",
      "1\u00a0200,00\u00a0€",
      "80,50\u00a0€",
      "80,456\u00a0€",
      "n/a",
      "1\u00a0360,96\u00a0€",
    ]);
    expect(text().split("\n")[1]).toBe("| ---: |");
    edit((e) => edits.setFormat(e, 0, {}, "fr"));
    expect(cells().map((r) => r[0])).toEqual([
      "Price",
      "1200",
      "80,5",
      "80,456",
      "n/a",
      "1360,956",
    ]);
  });

  it("change how a whole table writes them", () => {
    open(md("P", "1.5", '[1](=SUM(ABOVE) "fr")'));
    expect(shown()).toEqual(["Check 1"]);
    expect(text()).toContain('[—](=SUM(ABOVE) "fr")');
    editor.commands.setTextSelection(3);
    edit((e) => edits.setStyle(e, "en"));
    expect(shown()).toEqual(["1.5"]);
  });
});

describe("cells from a spreadsheet", () => {
  const data = (html: string, plain = "") =>
    ({
      getData: (type: string) => (type === "text/html" ? html : plain),
    }) as DataTransfer;

  it("are read from Excel, Google Sheets, Numbers and plain tabs", () => {
    const excel = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><style>td{color:red}</style></head><body><!--StartFragment--><table><col width=87><tr height=21><td>Item</td><td>Price</td></tr><tr><td>Bread | milk</td><td align=right>3<br>50</td></tr></table><!--EndFragment--></body></html>`;
    const sheets = `<meta charset='utf-8'><google-sheets-html-origin><style>td {border: 1px}</style><table dir="ltr"><tbody><tr><td data-sheets-value='{"1":2}'>Item</td><td>Price</td></tr></tbody></table>`;
    const numbers = `<html><body><table><tbody><tr><td><p>Item</p></td><td><p>Price</p></td></tr></tbody></table></body></html>`;
    expect(pastedCells(data(excel))).toEqual([
      ["Item", "Price"],
      ["Bread | milk", "3 50"],
    ]);
    expect(pastedCells(data(sheets))).toEqual([["Item", "Price"]]);
    expect(pastedCells(data(numbers))).toEqual([["Item", "Price"]]);
    expect(pastedCells(data("", "a\tb\r\n1\t2\r\n"))).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
    expect(fromTabs('"two\nlines"\t"say ""hi"""')).toEqual([
      ["two lines", 'say "hi"'],
    ]);
  });

  it("are not taken from a text, a page or the editor itself", () => {
    expect(pastedCells(data("<p>Hello</p>", "Hello\tyou"))).toBeNull();
    expect(
      pastedCells(data("<p>Prices</p><table><tr><td>a<td>b</table>"))
    ).toBeNull();
    expect(
      pastedCells(data('<table data-pm-slice="1 1 []"><tr><td>a<td>b</table>'))
    ).toBeNull();
    expect(pastedCells(data("<table><tr><td>one</table>"))).toBeNull();
  });

  it("never lose a first amount among the titles", () => {
    expect(
      asTable([
        ["Bread", "3"],
        ["Milk", "2"],
      ])
    ).toMatchObject({
      titles: false,
      rows: [
        ["", ""],
        ["Bread", "3"],
        ["Milk", "2"],
      ],
    });
    expect(
      asTable([
        ["Item", "2025"],
        ["a", "1"],
      ]).titles
    ).toBe(true);
    expect(
      asTable([
        ["Item", "10 €"],
        ["a", "1"],
      ]).titles
    ).toBe(false);
  });

  it("fill a table from the caret and make it larger", () => {
    open(md("A | B", "1 | 2"), [1, 1]);
    edit((e, at) =>
      fillCells(e, at, [
        ["8", "9|"],
        ["6", "7"],
      ])
    );
    expect(text()).toBe(
      "| A | B |  |\n| --- | --- | --- |\n| 1 | 8 | 9\\| |\n|  | 6 | 7 |"
    );
  });
});

describe("in words", () => {
  const t = (key: string, named: Record<string, unknown> = {}) =>
    `${key.replace("editor.table.", "")}${Object.keys(named).length ? `(${Object.values(named).join()})` : ""}`;

  it("says where a result comes from", () => {
    open(
      md(
        "Qty | Price | ",
        '2 | 10 | [1](=A2*(B2-1) "en")',
        '3 |  | [1](=IF(A3>1,1) "en")',
        '| [1](=SUM(ABOVE) "en") | [1](=B4/2 "en")'
      )
    );
    const { grid, results } = table();
    const say = (row: number, col: number) =>
      explain(
        grid[row]![col]!.formula!,
        { row, col },
        grid,
        results[row]![col]!,
        t
      );
    expect(say(1, 2)).toBe("Qty × (Price − 1)");
    expect(say(2, 2)).toBe("=IF(A3>1,1)");
    expect(say(3, 1)).toBe("of.sum(Price), rows(1), emptyCells(1)");
    expect(say(3, 2)).toBe("Price ÷ 2");
    expect(
      problemWords(
        { code: "unreadable_number", cells: [{ row: 1, col: 1 }] },
        grid,
        t
      )
    ).toContain("10,Price");
  });

  it("reads a formula typed in French or in English, and writes it in French", () => {
    for (const typed of ["=SOMME(B2;B4)", "=sum(B2,B4)", "= somme(b2 ; b4)"])
      expect(fromLocal(typed, "fr").replace(/\s/g, "")).toBe("SUM(B2,B4)");
    expect(fromLocal("=B2*1,5", "fr")).toBe("B2*1.5");
    expect(fromLocal("=ARRONDI(B2*1,5;2)", "fr")).toBe("ROUND(B2*1.5,2)");
    expect(fromLocal("=round(1,2)", "en")).toBe("ROUND(1,2)");
    expect(toLocal("ROUND(SUM(B2:B4)*1.5,2)", "fr")).toBe(
      "ARRONDI(SOMME(B2:B4)*1,5;2)"
    );
  });
});
