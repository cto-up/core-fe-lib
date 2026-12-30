import { describe, expect, it } from "vitest";
import { fromMarkdown, toMarkdown } from "./index";

const roundTrip = (md: string) => toMarkdown(fromMarkdown(md));

// Every element the editor offers in Markdown mode, in the serializer's own
// (canonical) spelling.
const FIXTURE = [
  "# Refunds",
  "Refund a customer within **120 days**, *politely* and ~~quickly~~ — see [Card disputes](/kb/p/42) or `REF-1`.",
  "## Who approves",
  "| Amount | Approver |\n| --- | --- |\n| Up to €500 | Support **agent** |\n| A \\| B | Finance |",
  "### Steps",
  "1. Open the charge\n2. Choose **Refund**\n\n   Paste the ticket number.",
  "- one\n- two\n  - nested",
  "> Never refund after a chargeback.\n>\n> Ask Finance.",
  "```sql\nSELECT 1;\n```",
  "---",
  "#### Fine print",
  "Line one\nline two",
].join("\n\n");

describe("Markdown round trip", () => {
  it("keeps every supported element unchanged", () => {
    expect(roundTrip(FIXTURE)).toBe(FIXTURE);
  });

  it("is stable once normalised, a single newline kept as a line break", () => {
    expect(roundTrip("Hello\\\nThere")).toBe("Hello\nThere");
    const loose =
      "Intro\nwrapped line\n\n* star list\n* second\n\n__bold__ and _em_";
    const once = roundTrip(loose);
    expect(once).toBe(
      "Intro\nwrapped line\n\n- star list\n- second\n\n**bold** and *em*"
    );
    expect(roundTrip(once)).toBe(once);
  });
});

it("keeps a template's variable in a link", () => {
  const md = "Last time: [the page](/kb/p/{{previous-page}})";
  expect(roundTrip(md)).toBe(md);
  expect(roundTrip("[a](/kb/p/%7B%7Bprevious-page%7D%7D)")).toBe(
    "[a](/kb/p/{{previous-page}})"
  );
});

describe("toMarkdown", () => {
  it("keeps one marker across neighbouring text and puts spaces outside it", () => {
    expect(
      toMarkdown({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              { type: "text", text: "a " },
              { type: "text", text: "bold ", marks: [{ type: "bold" }] },
              {
                type: "text",
                text: "and italic",
                marks: [{ type: "bold" }, { type: "italic" }],
              },
              { type: "text", text: " end" },
            ],
          },
        ],
      })
    ).toBe("a **bold *and italic*** end");
  });

  it("escapes Markdown characters and a line that would start a block", () => {
    expect(
      toMarkdown({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "# not a title, *no* [link]" }],
          },
          {
            type: "paragraph",
            content: [{ type: "text", text: "- not a list" }],
          },
        ],
      })
    ).toBe("\\# not a title, \\*no\\* \\[link\\]\n\n\\- not a list");
    expect(roundTrip("\\# not a title, \\*no\\* \\[link\\]")).toBe(
      "\\# not a title, \\*no\\* \\[link\\]"
    );
  });
});

describe("images", () => {
  const owns = (url: string) => url.startsWith("/kb/images/");
  const keep = (md: string) => toMarkdown(fromMarkdown(md, owns));

  it("keeps a stored image and its description wherever it stands", () => {
    const md = [
      "![The *approval* \\[new\\] button](/kb/images/1)".replace(/\*/g, "\\*"),
      "Before ![](/kb/images/2) after",
      "- item\n\n  ![a](/kb/images/3)",
      "| A |\n| --- |\n| ![b \\| c](/kb/images/4) |",
      "[![d](/kb/images/5)](https://example.com)",
    ].join("\n\n");
    expect(keep(md)).toBe(md);
    expect(fromMarkdown(md, owns).content?.[0].content).toEqual([
      {
        type: "image",
        attrs: { src: "/kb/images/1", alt: "The *approval* [new] button" },
      },
    ]);
  });

  it("makes an image stored elsewhere a link, never an image", () => {
    expect(keep("![Map](https://t.example/1.png)")).toBe(
      "[Map](https://t.example/1.png)"
    );
    expect(keep("![](https://t.example/1.png)")).toBe(
      "[https://t.example/1.png](https://t.example/1.png)"
    );
    expect(keep("[![Map](https://t.example/1.png)](/kb/p/1)")).toBe(
      "[Map](/kb/p/1)"
    );
  });

  it("without a host that stores them is the alt text, as before", () => {
    expect(roundTrip("![Map](/kb/images/1)")).toBe("Map");
  });

  it("never turns a link after an exclamation mark into an image", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Wow!" },
            {
              type: "text",
              text: "Refunds",
              marks: [{ type: "link", attrs: { href: "/kb/images/1" } }],
            },
          ],
        },
      ],
    };
    expect(toMarkdown(doc)).toBe("Wow\\![Refunds](/kb/images/1)");
    expect(fromMarkdown(toMarkdown(doc), owns).content).toMatchObject(
      doc.content
    );
  });
});

describe("fromMarkdown", () => {
  it("never turns raw HTML into markup", () => {
    const doc = fromMarkdown("<script>alert(1)</script>");
    expect(JSON.stringify(doc)).not.toContain('"type":"script"');
    expect(toMarkdown(doc)).toContain("<script>");
  });

  it("caps headings at level 4 and keeps a code block's language", () => {
    const doc = fromMarkdown("###### Deep\n\n```ts\nconst a = 1\n```");
    expect(doc.content?.[0]).toMatchObject({
      type: "heading",
      attrs: { level: 4 },
    });
    expect(doc.content?.[1]).toMatchObject({
      type: "codeBlock",
      attrs: { language: "ts" },
    });
  });

  it("leaves out the empty paragraph the editor keeps after a closing block", () => {
    expect(
      toMarkdown({
        type: "doc",
        content: [
          {
            type: "codeBlock",
            attrs: { language: "sql" },
            content: [{ type: "text", text: "SELECT 1;" }],
          },
          { type: "paragraph" },
        ],
      })
    ).toBe("```sql\nSELECT 1;\n```");
  });
});

describe("formulas in a table (ADR 124)", () => {
  const table = (...rows: string[]) =>
    ["| Item | Price |", "| --- | ---: |", ...rows].join("\n");

  it("calculates again what is read, and writes places, format and alignment", () => {
    const md = table(
      "| a | 10 |",
      "| b | 20 |",
      '| **Total** | **[99](=SUM(ABOVE) "en EUR 2")** |',
      '| Left | [1](=100-B4 "en") |'
    );
    const out = roundTrip(md);
    expect(out).toBe(md.replace("[99]", "[€30.00]").replace("[1]", "[70]"));
    expect(roundTrip(out)).toBe(out);
  });

  it("names cells by id in the document, the same for whoever reads it", () => {
    const md = table("| a | 10 |", '| b | [1](=IF(B2<5,B2,9) "en") |');
    const doc = fromMarkdown(md);
    expect(doc).toEqual(fromMarkdown(md));
    const rows = doc.content![0]!.content!;
    expect(rows[1]!.content![1]!.attrs).toMatchObject({ id: "b2" });
    expect(JSON.stringify(rows[2])).toContain("IF(#b2<5,#b2,9)");
    // A row that comes in between changes the places, not the formula.
    rows.splice(1, 0, {
      type: "tableRow",
      content: rows[1]!.content!.map((c) => ({ ...c, attrs: {} })),
    });
    expect(toMarkdown(doc)).toContain('[9](=IF(B3<5,B3,9) "en")');
  });

  it("writes a dash for a problem and nothing for an empty result", () => {
    expect(roundTrip(table('| a | [7](=B9 "en") |'))).toContain(
      '[—](=#gone "en")'
    );
    expect(
      roundTrip(table("| a |  |", '| b | [7](=SUM(ABOVE) "en") |'))
    ).toContain('[](=SUM(ABOVE) "en")');
  });

  it("leaves such a link outside a table alone", () => {
    expect(roundTrip("[60](=SUM(ABOVE))")).toBe("[60](=SUM(ABOVE))");
  });

  it("never lets a line break in a cell break the table", () => {
    const cell = (content: object[]) => ({
      type: "tableCell",
      content: [{ type: "paragraph", content }],
    });
    const doc = {
      type: "doc",
      content: [
        {
          type: "table",
          content: [
            {
              type: "tableRow",
              content: [
                cell([
                  { type: "text", text: "a" },
                  { type: "hardBreak" },
                  { type: "text", text: "b" },
                ]),
              ],
            },
          ],
        },
      ],
    };
    expect(toMarkdown(doc)).toBe("| a b |\n| --- |");
  });
});

describe("a section hint", () => {
  const page =
    "## News\n\n{{hint: One line, with *stars* and _bars_}}\n\n## Topics";

  it("is an empty paragraph carrying its words, and comes back as written", () => {
    expect(fromMarkdown(page).content?.[1]).toEqual({
      type: "paragraph",
      attrs: { hint: "One line, with *stars* and _bars_" },
    });
    expect(roundTrip(page)).toBe(page);
  });

  it("at the end of a page is not taken for the caret's empty line", () => {
    expect(roundTrip("## News\n\n{{hint: A}}")).toBe("## News\n\n{{hint: A}}");
  });

  it("gives way to what is typed on its line", () => {
    const typed = {
      type: "paragraph",
      attrs: { hint: "A" },
      content: [{ type: "text", text: "We hired Ana" }],
    };
    expect(toMarkdown({ type: "doc", content: [typed] })).toBe("We hired Ana");
  });

  it("is not a quote, nor a variable, nor words in a sentence", () => {
    for (const md of [
      "> One line per topic",
      "{{series}}",
      "Write {{hint: A}} in a template",
      "- {{hint: A}}",
      "{{hint: }}",
    ]) {
      expect(JSON.stringify(fromMarkdown(md))).not.toContain('"hint"');
      expect(roundTrip(md)).toBe(md);
    }
  });
});

describe("a page template", () => {
  const variables = ["team", "previous-page"];
  const template = [
    "<!-- ai: no-added-headings -->",
    "Last time: [the page](/kb/p/{{previous-page}})",
    "## Since last time\n<!-- ai: off -->",
    "```tasks\nboard: {{team}}\n```",
    "## News",
    "{{hint: One line, with *stars* and a /card}}",
    "For **{{team}}**, not `{{team}}` nor {{taem}}",
  ].join("\n\n");
  const parse = (md: string) => fromMarkdown(md, undefined, { variables });

  it("comes back as written", () => {
    expect(toMarkdown(parse(template))).toBe(template);
  });

  it("holds objects where a page holds codes", () => {
    const [rule, , since, tasks, news, hint, words] = parse(template).content!;
    expect(rule).toEqual({ type: "templateNoHeadings" });
    expect(since!.attrs).toEqual({ level: 2, aiOff: true });
    expect(tasks!.content![0]!.text).toBe("board: {{team}}");
    expect(news!.attrs).toEqual({ level: 2 });
    expect(hint).toEqual({
      type: "templateHint",
      content: [{ type: "text", text: "One line, with *stars* and a /card" }],
    });
    expect(words!.content!.map((n) => n.type)).toEqual([
      "text",
      "templateVariable",
      "text",
      "text",
      "text",
    ]);
  });

  it("finds the mark of a section wherever people left it, and writes it under the heading", () => {
    const md = "## A\n\nWords\n\n<!-- ai: off -->\nMore";
    expect(toMarkdown(parse(md))).toBe(
      "## A\n<!-- ai: off -->\n\nWords\n\nMore"
    );
  });

  it("keeps as text a mark that marks nothing, or is shown as code", () => {
    for (const md of [
      "<!-- ai: off -->\n\n## A",
      "## A\n\n<!-- ai: no-added-headings -->",
      "## A\n\n```\n<!-- ai: off -->\n```",
    ])
      expect(toMarkdown(parse(md))).toBe(md);
  });

  it("drops a hint with no words", () => {
    expect(
      toMarkdown({
        type: "doc",
        content: [{ type: "templateHint" }],
      })
    ).toBe("");
  });

  it("is read as codes by a page's editor", () => {
    expect(JSON.stringify(fromMarkdown(template))).not.toContain("template");
  });
});
