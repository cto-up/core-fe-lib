import { describe, expect, it } from "vitest";
import shared from "./table-formula-cases.json";
import {
  MAX_DEPTH,
  MAX_FORMULA_LENGTH,
  MAX_OPERATIONS,
  MAX_TABLE_CELLS,
  calculate,
  cellAt,
  cellName,
  findCell,
  formulaTitle,
  isProblem,
  parseFormula,
  readFormula,
  shownResult,
  type Cell,
  type Formula,
} from "./table-formula";
import { formatOf, readOtherway, styleOf } from "./table-numbers";

interface Want {
  shown?: string;
  problem?: string;
  cells?: string[];
  used?: number;
  empty?: number;
  words?: number;
  title?: string | null;
}
const gridOf = (rows: unknown[][]): Cell[][] =>
  rows.map((r) =>
    r.map((c) =>
      typeof c === "string" ? { text: c } : { text: "", formula: c as Formula }
    )
  );

describe("the cases shared with Go", () => {
  it.each(shared.tables)("$name", ({ rows, want }) => {
    const grid = gridOf(rows);
    const results = calculate(grid);
    for (const [name, w] of Object.entries(want as Record<string, Want>)) {
      const at = findCell(grid, name)!;
      const got = results[at.row]![at.col]!;
      expect([name, got.problem?.code]).toEqual([name, w.problem]);
      if (w.cells) expect(got.problem!.cells.map(cellName)).toEqual(w.cells);
      if (w.shown !== undefined)
        expect(shownResult(got, grid[at.row]![at.col]!.formula!)).toBe(w.shown);
      if (w.used !== undefined) expect(got.used).toHaveLength(w.used);
      if (w.empty !== undefined) expect(got.empty).toBe(w.empty);
      if (w.words !== undefined) expect(got.words).toHaveLength(w.words);
      if (w.title !== undefined)
        expect(got.title ? cellName(got.title) : null).toBe(w.title);
    }
  });
  it.each(shared.syntax)("refuses $formula", ({ formula, at }) => {
    expect(parseFormula(formula)).toMatchObject({ code: "syntax", at });
  });
});

describe("limits, at and one over", () => {
  const problem = (f: string) => {
    const got = parseFormula(f);
    return isProblem(got) ? got : null;
  };
  it("length, operations and depth of a formula", () => {
    expect(problem("1".padStart(MAX_FORMULA_LENGTH))).toBeNull();
    expect(problem("1".padStart(MAX_FORMULA_LENGTH + 1))).toMatchObject({
      code: "too_large",
      size: 501,
      limit: 500,
    });
    const ops = (n: number) => "1" + "+1".repeat(n);
    expect(problem(ops(MAX_OPERATIONS))).toBeNull();
    expect(problem(ops(MAX_OPERATIONS + 1))?.code).toBe("too_large");
    const deep = (n: number) => "(".repeat(n) + "1" + ")".repeat(n);
    expect(problem(deep(MAX_DEPTH - 1))).toBeNull();
    expect(problem(deep(MAX_DEPTH))?.code).toBe("too_large");
  });
  it("cells of a table", () => {
    const table = (rows: number) => {
      const grid = gridOf(Array.from({ length: rows }, () => ["1", "2"]));
      grid.at(-1)![1] = {
        text: "",
        formula: { formula: "SUM(ABOVE)", lang: "en" },
      };
      return calculate(grid).at(-1)![1]!;
    };
    expect(table(MAX_TABLE_CELLS / 2).value).toBe(
      (MAX_TABLE_CELLS / 2 - 2) * 2
    );
    expect(table(MAX_TABLE_CELLS / 2 + 1).problem).toEqual({
      code: "too_large",
      cells: [],
      size: MAX_TABLE_CELLS + 2,
      limit: MAX_TABLE_CELLS,
    });
  });
});

it("names cells past Z", () => {
  for (const [name, col] of [
    ["A1", 0],
    ["Z1", 25],
    ["AA1", 26],
    ["AZ1", 51],
    ["BA1", 52],
  ] as const) {
    expect(cellName({ row: 0, col })).toBe(name);
    expect(cellAt(name)).toEqual({ row: 0, col });
  }
});

it("keeps a formula in a link's address and title", () => {
  const f: Formula = {
    formula: "IF(A1<B1,1,2)",
    lang: "fr",
    format: "EUR",
    decimals: 2,
    skip: true,
  };
  expect(formulaTitle(f)).toBe("fr EUR 2 skip");
  expect(readFormula("=IF(A1%3CB1,1,2)", "fr EUR 2 skip")).toEqual(f);
  expect(readFormula("/kb/p/1", null)).toBeNull();
});

it("tells how a table writes numbers, and asks when 1,440 is all it has", () => {
  expect(styleOf(["Item", "1,440.50"])).toBe("en");
  expect(styleOf(["12,5", "10"])).toBe("fr");
  expect(styleOf(["1 440", "1,440"])).toBe("fr");
  expect(styleOf(["1,440", "10"])).toBe("ask");
  expect(styleOf(["10", "n/a"])).toBeNull();
  expect(readOtherway("1,440.50", "fr")).toBe(1440.5);
});

it("takes the format most numbers of a column show", () => {
  expect(formatOf(["10,50 €", "3", "1 200 €"], "fr")).toEqual({
    format: "EUR",
    decimals: 2,
  });
  expect(formatOf(["1,200", "3"], "en")).toEqual({ format: "group" });
  expect(formatOf(["5%"], "en")).toEqual({ format: "percent" });
  expect(formatOf(["3", "x"], "en")).toEqual({});
});
