import markdownit from "markdown-it";
import type Token from "markdown-it/lib/token.mjs";
import type { JSONContent } from "@tiptap/core";
import { formulaText, linkCells, tableRows } from "./table-doc";
import { readFormula } from "./table-formula";
import { hintLine, hintOf } from "./hints";
import {
  AI_NO_HEADINGS,
  AI_OFF,
  isolateMarks,
  placeMark,
  variableText,
  withVariables,
} from "./template";

export { hintLine, hintOf } from "./hints";

/**
 * Markdown in and out of the Tiptap editor, for a fixed set of elements:
 * paragraph, headings 1–4, bold, italic, strike, inline code, link, code block
 * (with language), blockquote, bullet and ordered lists, horizontal rule, hard
 * break, GFM tables with inline content and, for a host that stores them,
 * images. In a table a link such as [60](=SUM(ABOVE) "en") is a formula and its
 * result (office ADR 124). A line {{hint: words}} is an empty paragraph with
 * that hint. Anything else has no Markdown form and is not offered by the editor
 * in Markdown mode.
 */

type Mark = { type: string; attrs?: Record<string, unknown> };
const MARK_ORDER = ["link", "bold", "italic", "strike"];
const OPEN: Record<string, (m: Mark) => string> = {
  link: () => "[",
  bold: () => "**",
  italic: () => "*",
  strike: () => "~~",
};
const CLOSE: Record<string, (m: Mark) => string> = {
  link: (m) => `](${String(m.attrs?.href ?? "")})`,
  bold: () => "**",
  italic: () => "*",
  strike: () => "~~",
};

const sameMark = (a: Mark, b: Mark) =>
  a.type === b.type && (a.type !== "link" || a.attrs?.href === b.attrs?.href);

function escapeText(text: string, inTable: boolean): string {
  const out = text.replace(/[\\`*_[\]~]/g, "\\$&");
  return inTable ? out.replace(/\|/g, "\\|") : out;
}

// inline serializes a block's inline children, keeping a mark open across
// neighbouring text nodes and moving spaces outside the markers.
function inline(nodes: JSONContent[] = [], inTable = false): string {
  let out = "";
  const open: Mark[] = [];
  const closeTo = (keep: number) => {
    const spaces = out.match(/ +$/)?.[0] ?? "";
    out = out.slice(0, out.length - spaces.length);
    while (open.length > keep)
      out += CLOSE[open[open.length - 1].type](open.pop()!);
    out += spaces;
  };
  for (const node of nodes) {
    if (node.type === "hardBreak") {
      closeTo(0);
      // A line break inside a paragraph is a plain newline, as typed.
      // A row of a table is one line.
      out += inTable ? " " : "\n";
      continue;
    }
    const image = node.type === "image";
    const formula = node.type === "tableFormula";
    const marks = (node.marks ?? []) as Mark[];
    const code = marks.some((m) => m.type === "code");
    const wanted = marks
      .filter((m) => m.type !== "code" && OPEN[m.type])
      .sort((a, b) => MARK_ORDER.indexOf(a.type) - MARK_ORDER.indexOf(b.type));
    let keep = 0;
    while (
      keep < open.length &&
      keep < wanted.length &&
      sameMark(open[keep], wanted[keep])
    )
      keep++;
    closeTo(keep);
    let text = node.text ?? "";
    const lead = text.match(/^ +/)?.[0] ?? "";
    if (keep < wanted.length && lead) {
      out += lead;
      text = text.slice(lead.length);
    }
    for (const m of wanted.slice(keep)) {
      // "!" before a link would make it an image.
      if (m.type === "link") out = out.replace(/!$/, "\\!");
      out += OPEN[m.type](m);
      open.push(m);
    }
    if (node.type === "templateVariable")
      out += variableText(String(node.attrs?.name));
    else if (image) {
      const alt = String(node.attrs?.alt ?? "").replace(/\s+/g, " ");
      out += `![${escapeText(alt, inTable)}](${String(node.attrs?.src ?? "")})`;
    } else if (formula) out += formulaText(node);
    else if (code) {
      const fence = text.includes("`") ? "``" : "`";
      out += `${fence}${text}${fence}`;
    } else out += escapeText(text, inTable);
  }
  closeTo(0);
  return out;
}

const RULE: Record<string, string> = {
  left: ":---",
  center: ":---:",
  right: "---:",
};

const indent = (text: string, prefix: string, first = prefix) =>
  text
    .split("\n")
    .map(
      (line, i) => (i === 0 ? first : line ? prefix : prefix.trimEnd()) + line
    )
    .join("\n");

function escapeBlockStart(text: string): string {
  return text.replace(/^(#{1,6} |>|[-+*] |\d+[.)] )/, "\\$1");
}

function block(node: JSONContent): string {
  const kids = node.content ?? [];
  switch (node.type) {
    case "paragraph": {
      const text = paragraphText(node);
      if (!kids.length && node.attrs?.hint)
        return hintLine(String(node.attrs.hint));
      // A hint typed or edited as text keeps its words as typed.
      if (text !== null && hintOf(text)) return text.trim();
      return escapeBlockStart(inline(kids));
    }
    case "heading": {
      const line = `${"#".repeat(Number(node.attrs?.level ?? 1))} ${inline(kids)}`;
      return node.attrs?.aiOff ? `${line}\n${AI_OFF}` : line;
    }
    case "templateHint": {
      const words = (paragraphText(node) ?? "").trim();
      return words ? hintLine(words) : "";
    }
    case "templateNoHeadings":
      return AI_NO_HEADINGS;
    case "codeBlock": {
      const text = kids.map((k) => k.text ?? "").join("");
      return `\`\`\`${String(node.attrs?.language ?? "")}\n${text}\n\`\`\``;
    }
    case "blockquote":
      return indent(blocks(kids), "> ");
    case "horizontalRule":
      return "---";
    case "bulletList":
      return kids
        .map((item) => indent(itemBlocks(item.content ?? []), "  ", "- "))
        .join("\n");
    case "orderedList": {
      const start = Number(node.attrs?.start ?? 1);
      return kids
        .map((item, i) => {
          const marker = `${start + i}. `;
          return indent(
            itemBlocks(item.content ?? []),
            " ".repeat(marker.length),
            marker
          );
        })
        .join("\n");
    }
    case "table": {
      const rows = tableRows(node).map((row) =>
        (row.content ?? []).map((cell) =>
          (cell.content ?? [])
            .map((p) => inline(p.content ?? [], true))
            .join(" ")
        )
      );
      if (!rows.length) return "";
      const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
      return [
        line(rows[0]),
        line(
          (kids[0]!.content ?? []).map(
            (cell) => RULE[String(cell.attrs?.align ?? "")] ?? "---"
          )
        ),
        ...rows.slice(1).map(line),
      ].join("\n");
    }
    default:
      return inline(kids);
  }
}

/** The text of a paragraph with no mark nor anything but text, else null. */
function paragraphText(node: JSONContent): string | null {
  const kids = node.content ?? [];
  return kids.every((k) => k.type === "text" && !k.marks?.length)
    ? kids.map((k) => k.text ?? "").join("")
    : null;
}

function blocks(nodes: JSONContent[]): string {
  return nodes.map(block).join("\n\n");
}

// itemBlocks keeps a list item tight: a sub-list follows its paragraph on the
// next line instead of after a blank one.
function itemBlocks(nodes: JSONContent[]): string {
  return nodes
    .map(
      (n, i) =>
        (i === 0 ? "" : /List$/.test(n.type ?? "") ? "\n" : "\n\n") + block(n)
    )
    .join("");
}

/** toMarkdown serializes an editor document (editor.getJSON()). */
export function toMarkdown(doc: JSONContent): string {
  const content = [...(doc.content ?? [])];
  // The editor keeps an empty paragraph after a closing block (a code block,
  // a table) so the caret can leave it; it is not part of the text.
  while (content.length > 1 && isEmptyParagraph(content[content.length - 1]))
    content.pop();
  return blocks(content);
}

function isEmptyParagraph(node: JSONContent): boolean {
  return (
    node.type === "paragraph" &&
    !(node.content ?? []).length &&
    !node.attrs?.hint
  );
}

const md = markdownit({ html: false, linkify: false });

// markdown-it encodes a link's braces: a template's {{variable}} would no longer
// be one.
const keepVariables = (href: string) =>
  href.replace(/%7B%7B([a-z][a-z-]*)%7D%7D/gi, "{{$1}}");

/**
 * fromMarkdown parses Markdown into an editor document (editor.setContent).
 * ownsImage says which image addresses the host stores: those are image nodes
 * and one on another site stays a link, so reading a page never loads a third party's
 * file. Without it an image is its alt text. variables are those of a page
 * template: given, what only a template holds is what its editor shows
 * (template.ts).
 */
export function fromMarkdown(
  markdown: string,
  ownsImage?: (url: string) => boolean,
  { variables }: { variables?: readonly string[] } = {}
): JSONContent {
  const tokens = md.parse(variables ? isolateMarks(markdown) : markdown, {});
  const root: JSONContent = { type: "doc", content: [] };
  const stack: JSONContent[] = [root];
  const top = () => stack[stack.length - 1];
  const push = (node: JSONContent) => {
    (top().content ??= []).push(node);
    stack.push(node);
  };
  const add = (node: JSONContent) => (top().content ??= []).push(node);
  let inTable = false;

  for (const tok of tokens) {
    switch (tok.type) {
      case "paragraph_open":
        push({ type: "paragraph" });
        break;
      case "heading_open":
        push({
          type: "heading",
          attrs: { level: Math.min(4, Number(tok.tag.slice(1))) },
        });
        break;
      case "blockquote_open":
        push({ type: "blockquote" });
        break;
      case "bullet_list_open":
        push({ type: "bulletList" });
        break;
      case "ordered_list_open":
        push({
          type: "orderedList",
          attrs: { start: Number(tok.attrGet("start") ?? 1) },
        });
        break;
      case "list_item_open":
        push({ type: "listItem" });
        break;
      case "table_open":
        inTable = true;
        push({ type: "table" });
        break;
      case "tr_open":
        push({ type: "tableRow" });
        break;
      case "th_open":
      case "td_open":
        {
          const align = /text-align:(\w+)/.exec(
            tok.attrGet("style") ?? ""
          )?.[1];
          push({
            type: tok.type === "th_open" ? "tableHeader" : "tableCell",
            ...(align ? { attrs: { align } } : {}),
          });
        }
        push({ type: "paragraph" });
        break;
      case "th_close":
      case "td_close":
        stack.pop();
        stack.pop();
        break;
      case "paragraph_close":
      case "heading_close":
      case "blockquote_close":
      case "bullet_list_close":
      case "ordered_list_close":
      case "list_item_close":
      case "table_close":
        inTable = false;
        linkCells(top());
        stack.pop();
        break;
      case "tr_close":
        stack.pop();
        break;
      case "fence":
      case "code_block": {
        const text = tok.content.replace(/\n$/, "");
        add({
          type: "codeBlock",
          attrs: { language: tok.info.trim() || null },
          ...(text ? { content: [{ type: "text", text }] } : {}),
        });
        break;
      }
      case "hr":
        add({ type: "horizontalRule" });
        break;
      case "inline": {
        const line =
          stack.length === 2 && top().type === "paragraph" ? tok.content : "";
        const hint = hintOf(line);
        if (hint) {
          if (variables)
            Object.assign(top(), {
              type: "templateHint",
              content: [{ type: "text", text: hint }],
            });
          else top().attrs = { hint };
          break;
        }
        if (variables && line && placeMark(root, line)) break;
        const inlines = inlineNodes(tok.children ?? [], ownsImage, inTable);
        const content = variables
          ? inlines.flatMap((n) =>
              n.type === "text" && !n.marks?.some((m) => m.type === "code")
                ? withVariables(n, variables)
                : [n]
            )
          : inlines;
        if (content.length) (top().content ??= []).push(...content);
        break;
      }
    }
  }
  return root;
}

const isRemote = (url: string) => /^https?:\/\//i.test(url);

/** imageAlt is an image token's alt text, without its markup. */
export function imageAlt(tok: Token): string {
  return (tok.children ?? [])
    .map((c) => (c.type === "softbreak" ? " " : c.content))
    .join("");
}

function inlineNodes(
  children: Token[],
  ownsImage?: (url: string) => boolean,
  inTable = false
): JSONContent[] {
  const out: JSONContent[] = [];
  const marks: Mark[] = [];
  const text = (t: string, extra: Mark[] = []) => {
    if (!t) return;
    const all = [...marks, ...extra];
    out.push(
      all.length
        ? { type: "text", text: t, marks: all.map((m) => ({ ...m })) }
        : { type: "text", text: t }
    );
  };
  const pop = (type: string) => {
    const i = marks.map((m) => m.type).lastIndexOf(type);
    if (i >= 0) marks.splice(i, 1);
  };
  for (let i = 0; i < children.length; i++) {
    const tok = children[i]!;
    const formula =
      inTable && tok.type === "link_open"
        ? readFormula(tok.attrGet("href") ?? "", tok.attrGet("title"))
        : null;
    if (formula) {
      // Its words are the last result: it is calculated again.
      out.push({
        type: "tableFormula",
        attrs: { ...formula },
        ...(marks.length ? { marks: marks.map((m) => ({ ...m })) } : {}),
      });
      while (children[i]!.type !== "link_close") i++;
      continue;
    }
    switch (tok.type) {
      case "text":
        text(tok.content);
        break;
      // A single newline is a line break, as the author typed it (Notion,
      // chat), not a space as CommonMark would have it.
      case "softbreak":
      case "hardbreak":
        out.push({ type: "hardBreak" });
        break;
      case "code_inline":
        text(tok.content, [{ type: "code" }]);
        break;
      case "strong_open":
        marks.push({ type: "bold" });
        break;
      case "em_open":
        marks.push({ type: "italic" });
        break;
      case "s_open":
        marks.push({ type: "strike" });
        break;
      case "link_open":
        marks.push({
          type: "link",
          attrs: { href: keepVariables(tok.attrGet("href") ?? "") },
        });
        break;
      case "strong_close":
        pop("bold");
        break;
      case "em_close":
        pop("italic");
        break;
      case "s_close":
        pop("strike");
        break;
      case "link_close":
        pop("link");
        break;
      case "image": {
        const src = tok.attrGet("src") ?? "";
        if (!ownsImage) text(tok.content);
        else if (ownsImage(src))
          out.push({
            type: "image",
            attrs: { src, alt: imageAlt(tok) },
            ...(marks.length ? { marks: marks.map((m) => ({ ...m })) } : {}),
          });
        else if (!isRemote(src)) text(imageAlt(tok));
        else if (marks.some((m) => m.type === "link"))
          text(imageAlt(tok) || src);
        else
          text(imageAlt(tok) || src, [{ type: "link", attrs: { href: src } }]);
        break;
      }
    }
  }
  return out;
}
