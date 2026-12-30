/**
 * A section hint, alone on its line in a page template or a page:
 * {{hint: One line per topic}}. The editor shows it in grey while its section
 * is empty; it is never part of what a page says.
 */
const HINT = /^\{\{hint:[ \t]*(.*?)[ \t]*\}\}$/;

/** The words of a hint line; null for any other line. */
export function hintOf(line: string): string | null {
  return HINT.exec(line.trim())?.[1] || null;
}

export const hintLine = (words: string) => `{{hint: ${words}}}`;
