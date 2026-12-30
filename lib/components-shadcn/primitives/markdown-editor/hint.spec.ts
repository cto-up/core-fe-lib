// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { fromMarkdown, toMarkdown } from "../../../markdown";
import { emptyLineHint, sectionHints } from "./hint";

let editor: Editor | undefined;
afterEach(() => {
  editor?.destroy();
  editor = undefined;
});

function open(markdown: string, hintsAsText = false) {
  editor = new Editor({
    extensions: [StarterKit, emptyLineHint(() => "Type /"), sectionHints],
    content: fromMarkdown(markdown, undefined, { hintsAsText }),
  });
  return editor;
}
const words = (e: Editor) =>
  [...e.view.dom.querySelectorAll(".md-section-hint")].map((p) =>
    p.getAttribute("data-hint")
  );
const at = (e: Editor, hint: string) => {
  let pos = -1;
  e.state.doc.forEach((n, p) => {
    if (n.attrs.hint === hint) pos = p + 1;
  });
  return pos;
};
const PAGE = "## News\n\n{{hint: N}}\n\n## Topics\n\n{{hint: T}}";

describe("section hints", () => {
  it("show in each empty section, the caret's too", () => {
    const e = open(PAGE);
    e.commands.setTextSelection(at(e, "N"));
    expect(words(e)).toEqual(["N", "T"]);
  });

  it("go once their section holds text, whoever wrote it, and stay in the others", () => {
    const e = open(PAGE);
    e.view.dispatch(
      e.state.tr.insert(
        at(e, "N") + 1,
        e.schema.nodes.paragraph!.create(null, e.schema.text("From the AI"))
      )
    );
    expect(words(e)).toEqual(["T"]);
    expect(e.view.dom.querySelectorAll(".md-hint-gone")).toHaveLength(1);
  });

  it("are replaced by what is typed on their line, and return when it is erased", () => {
    const e = open(PAGE);
    const pos = at(e, "N");
    e.view.dispatch(e.state.tr.insertText("Hello", pos));
    expect(words(e)).toEqual(["T"]);
    expect(toMarkdown(e.getJSON())).toBe(
      "## News\n\nHello\n\n## Topics\n\n{{hint: T}}"
    );
    e.view.dispatch(e.state.tr.delete(pos, pos + 5));
    expect(words(e)).toEqual(["N", "T"]);
  });

  it("are not copied to the next line by Enter", () => {
    const e = open(PAGE);
    e.view.dispatch(e.state.tr.insertText("Hello", at(e, "N")));
    e.commands.setTextSelection(at(e, "N") + 5);
    e.commands.splitBlock();
    let held = 0;
    e.state.doc.forEach((n) => (held += n.attrs.hint === "N" ? 1 : 0));
    expect(held).toBe(1);
  });

  it("count a quote, a code block and a deeper heading as content", () => {
    for (const more of [
      "> A real quote",
      "```tasks\nboard: mine\n```",
      "### Budget",
    ])
      expect(
        words(open(`## News\n\n{{hint: N}}\n\n${more}\n\n## Topics`))
      ).toEqual([]);
  });

  it("are text to edit in a template", () => {
    const e = open(PAGE, true);
    expect(words(e)).toEqual([]);
    expect(e.view.dom.querySelectorAll(".md-hint-line")).toHaveLength(2);
  });
});
