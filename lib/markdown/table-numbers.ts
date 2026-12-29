/**
 * Numbers as people write them in a table's cells (office ADR 124). "en" is
 * 1,440.50 and "fr" 1 440,50: a way of writing, not the page's language.
 * The twin of Office's service/table_numbers.go: both pass the same cases
 * (table-formula-cases.json).
 */
export type NumberStyle = "en" | "fr";

export type Reading =
  | { kind: "empty" | "words" | "unreadable" }
  | { kind: "number"; value: number }
  /** "3 nights": a number and words, apart. */
  | { kind: "number_with_words"; value: number };

export interface NumberFormat {
  /** "group" (1 000), "percent", or a currency's code; none: as calculated. */
  format?: string;
  decimals?: number;
}

export const MAX_DECIMALS = 6;
export const CURRENCIES = [
  "EUR",
  "USD",
  "GBP",
  "CHF",
  "CAD",
  "AUD",
  "JPY",
  "CNY",
  "INR",
  "SEK",
  "NOK",
  "DKK",
  "PLN",
  "CZK",
  "MAD",
] as const;
const SIGNS: Record<string, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
  JPY: "¥",
};
const MONEY = new RegExp(`[€$£¥]|\\b(?:${CURRENCIES.join("|")})\\b`);

const NUMBER: Record<NumberStyle, RegExp> = {
  en: /^(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?$/,
  fr: /^(?:\d{1,3}(?: \d{3})+|\d+)?(?:,\d+)?$/,
};
const LETTERS = /^[^\d]*\p{L}{2,}[^\d]*$/u;

const plain = (text: string) =>
  text
    .replace(/[\s\u00a0\u202f]+/g, " ")
    .replace(/\u2212/g, "-")
    .trim();

function digits(text: string, style: NumberStyle): number | null {
  if (!/\d/.test(text) || !NUMBER[style].test(text)) return null;
  return Number(
    style === "en"
      ? text.replace(/,/g, "")
      : text.replace(/ /g, "").replace(",", ".")
  );
}

/** A number with its sign, its currency and "%", or null. */
function numberIn(text: string, style: NumberStyle): number | null {
  let s = text;
  const sign = /^[-+]/.exec(s)?.[0];
  if (sign) s = s.slice(1).trim();
  s = s.replace(MONEY, "").trim();
  const inner = sign ? null : /^[-+]/.exec(s)?.[0];
  if (inner) s = s.slice(1).trim();
  const percent = s.endsWith("%");
  if (percent) s = s.slice(0, -1).trim();
  const value = digits(s, style);
  if (value === null) return null;
  const signed = (sign ?? inner) === "-" ? 0 - value : value;
  return percent ? signed / 100 : signed;
}

export function readNumber(text: string, style: NumberStyle): Reading {
  const s = plain(text);
  if (!s) return { kind: "empty" };
  if (!/\d/.test(s)) return { kind: "words" };
  const value = numberIn(s, style);
  if (value !== null) return { kind: "number", value };
  // A number, a space and words; "12,5O" with a letter O is not one.
  const words = s.split(" ");
  for (let i = words.length - 1; i > 0; i--) {
    const [head, tail] = [
      words.slice(0, i).join(" "),
      words.slice(i).join(" "),
    ];
    for (const [number, rest] of [
      [head, tail],
      [tail, head],
    ]) {
      if (!LETTERS.test(rest!)) continue;
      const found = numberIn(number!, style);
      if (found !== null) return { kind: "number_with_words", value: found };
    }
  }
  return { kind: "unreadable" };
}

const other = (style: NumberStyle): NumberStyle =>
  style === "en" ? "fr" : "en";

/** The number a cell holds when read the other way, or null. */
export const readOtherway = (text: string, style: NumberStyle): number | null =>
  numberIn(plain(text), other(style));

/**
 * How a table writes its numbers, from its cells; "ask" when a cell such as
 * 1,440 is one number in one way and another in the other, and nothing
 * settles it; null when the cells do not say.
 */
export function styleOf(texts: string[]): NumberStyle | "ask" | null {
  let en = 0;
  let fr = 0;
  let unclear = false;
  for (const text of texts) {
    const s = plain(text);
    if (!/\d/.test(s)) continue;
    const a = numberIn(s, "en");
    const b = numberIn(s, "fr");
    if (a !== null && b === null) en++;
    else if (a === null && b !== null) fr++;
    else if (a !== b) unclear = true;
  }
  if (en && fr) return en >= fr ? "en" : "fr";
  if (en) return "en";
  if (fr) return "fr";
  return unclear ? "ask" : null;
}

/** The cell that styleOf asks about. */
export const unclearNumber = (texts: string[]): string | undefined =>
  texts.find((t) => {
    const [a, b] = [numberIn(plain(t), "en"), numberIn(plain(t), "fr")];
    return a !== null && b !== null && a !== b;
  });

/** The currency, percent and decimals that most numbers of a column show. */
export function formatOf(texts: string[], style: NumberStyle): NumberFormat {
  const seen = new Map<string, number>();
  let decimals = 0;
  for (const text of texts) {
    const s = plain(text);
    if (numberIn(s, style) === null) continue;
    const sign = MONEY.exec(s)?.[0];
    const format = s.endsWith("%")
      ? "percent"
      : sign
        ? (Object.keys(SIGNS).find((c) => SIGNS[c] === sign) ?? sign)
        : (style === "en" ? /\d,\d{3}/ : /\d \d{3}/).test(s)
          ? "group"
          : "";
    seen.set(format, (seen.get(format) ?? 0) + 1);
    const part = new RegExp(`\\${style === "en" ? "." : ","}(\\d+)`).exec(s);
    decimals = Math.max(decimals, part?.[1]?.length ?? 0);
  }
  if (!seen.size) return {};
  // Plain numbers beside money are money typed without its sign.
  const [format] = [...seen].sort(
    (a, b) => Number(!a[0]) - Number(!b[0]) || b[1] - a[1]
  )[0]!;
  return {
    ...(format ? { format } : {}),
    ...(decimals ? { decimals: Math.min(decimals, MAX_DECIMALS) } : {}),
  };
}

/** Halves away from zero, on the decimal digits: 1.005 is 1.01. */
export function roundTo(value: number, decimals: number): number {
  const size = Math.abs(value);
  if (!Number.isFinite(size) || size >= 1e15) return value;
  // 12 digits after the point clear what binary leaves (0.1 + 0.2).
  const scale = 10 ** decimals;
  const scaled = Number((size * scale).toFixed(6));
  const out = Math.floor(scaled + 0.5) / scale;
  return value < 0 && out ? 0 - out : out;
}

const PLAIN_DECIMALS = 10;

/** A number written in a style: 1 440,50 €. */
export function writeNumber(
  value: number,
  style: NumberStyle,
  { format, decimals }: NumberFormat = {}
): string {
  const shown = format === "percent" ? value * 100 : value;
  const rounded = roundTo(shown, decimals ?? PLAIN_DECIMALS);
  if (Math.abs(rounded) >= 1e15) return String(rounded);
  let [whole, part = ""] = Math.abs(rounded)
    .toFixed(decimals ?? PLAIN_DECIMALS)
    .split(".") as [string, string?];
  if (decimals === undefined) part = part.replace(/0+$/, "");
  if (format && format !== "percent")
    whole = whole.replace(/\B(?=(\d{3})+$)/g, style === "en" ? "," : "\u00a0");
  const text = whole + (part ? (style === "en" ? "." : ",") + part : "");
  const sign = rounded < 0 ? "-" : "";
  if (!format || format === "group") return sign + text;
  if (format === "percent")
    return sign + text + (style === "en" ? "%" : "\u00a0%");
  const money = SIGNS[format] ?? format;
  if (style === "fr") return `${sign}${text}\u00a0${money}`;
  return sign + money + (SIGNS[format] ? "" : "\u00a0") + text;
}
