import type { JSONContent } from "@tiptap/core";

/**
 * What only a page template holds, as its editor shows it: a hint
 * ({{hint: words}}) is a block of its words, a value a meeting's page is filled
 * with ({{team}}) an inline object, and the marks AI notes read a heading's
 * switch and a line. The Markdown is unchanged. Office's Go service reads the
 * same marks, letter for letter (meeting_notes.go).
 */
export const AI_OFF = "<!-- ai: off -->";
export const AI_NO_HEADINGS = "<!-- ai: no-added-headings -->";

const VARIABLE = /\{\{([a-z][a-z-]*)\}\}/g;

export const variableText = (name: string) => `{{${name}}}`;

/** Each {{name}} of text that names knows, with its place. */
export function variablesIn(text: string, names: readonly string[]) {
  return [...text.matchAll(VARIABLE)]
    .filter((m) => names.includes(m[1]!))
    .map((m) => ({ name: m[1]!, from: m.index, to: m.index + m[0].length }));
}

/** Text as editor nodes, its known variables as objects. */
export function withVariables(
  node: JSONContent,
  names: readonly string[]
): JSONContent[] {
  const text = node.text ?? "";
  const marks = node.marks?.length ? { marks: node.marks } : {};
  const out: JSONContent[] = [];
  let at = 0;
  const words = (to: number) => {
    if (to > at) out.push({ ...node, text: text.slice(at, to) });
  };
  for (const v of variablesIn(text, names)) {
    words(v.from);
    out.push({ type: "templateVariable", attrs: { name: v.name }, ...marks });
    at = v.to;
  }
  words(text.length);
  return out;
}

/** Puts each AI mark in a paragraph of its own: it is written right under its
 * heading, and right above text. */
export function isolateMarks(markdown: string): string {
  let fence = false;
  return markdown
    .split("\n")
    .flatMap((line) => {
      const t = line.trim();
      if (t.startsWith("```")) fence = !fence;
      return !fence && (t === AI_OFF || t === AI_NO_HEADINGS)
        ? ["", t, ""]
        : [line];
    })
    .join("\n");
}

/** Gives the mark in root's last paragraph its place: true when it has one. */
export function placeMark(root: JSONContent, mark: string): boolean {
  const kids = root.content!;
  const heads = kids.filter(
    (n) => n.type === "heading" && Number(n.attrs?.level) <= 2
  );
  const last = heads[heads.length - 1];
  if (mark === AI_OFF && last?.attrs?.level === 2) {
    last.attrs.aiOff = true;
    kids.pop();
    return true;
  }
  if (mark !== AI_NO_HEADINGS || heads.some((n) => n.attrs?.level === 2))
    return false;
  kids[kids.length - 1] = { type: "templateNoHeadings" };
  return true;
}
