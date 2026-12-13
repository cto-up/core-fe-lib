/** The parts of a refusal its sentence is made of. */
interface Refusal {
  code?: string;
  field?: string;
  size?: number;
  limit?: number;
}

type Translate = (key: string, named?: Record<string, unknown>) => string;

export interface RefusalI18n {
  t: Translate;
  te: (key: string) => boolean;
  locale: string;
}

/**
 * What a person reads when a server refuses what they wrote: which text, by
 * how much, and what to do. Null for any other failure.
 */
export function refusalText(error: unknown, i18n: RefusalI18n): string | null {
  const body = (error as { body?: Refusal } | null | undefined)?.body;
  const { t, te, locale } = i18n;
  switch (body?.code) {
    case "text_too_long": {
      const n = (v: number) => new Intl.NumberFormat(locale).format(v);
      const { size = 0, limit = 0 } = body;
      const label = `common.errors.texts.${body.field}`;
      return t("common.errors.textTooLong", {
        field: t(te(label) ? label : "common.errors.texts.other"),
        over: n(size - limit),
        size: n(size),
        limit: n(limit),
      });
    }
    case "request_too_large":
      return t("common.errors.requestTooLarge", {
        size: Math.floor((body.limit ?? 0) / 1_000_000),
      });
    case "invalid_text":
      return t("common.errors.hiddenCharacter");
    default:
      return null;
  }
}
