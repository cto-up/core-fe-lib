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
  const n = (v: number) => new Intl.NumberFormat(locale).format(v);
  const label = (fallback: string) => {
    const key = `common.errors.texts.${body?.field}`;
    return t(te(key) ? key : `common.errors.texts.${fallback}`);
  };
  switch (body?.code) {
    case "text_too_long": {
      const { size = 0, limit = 0 } = body;
      return t("common.errors.textTooLong", {
        field: label("other"),
        over: n(size - limit),
        size: n(size),
        limit: n(limit),
      });
    }
    case "too_many_items":
      return t("common.errors.tooManyItems", {
        field: label("list"),
        size: n(body.size ?? 0),
        limit: n(body.limit ?? 0),
      });
    case "too_large":
      return t("common.errors.tooLarge", {
        field: label("other"),
        size: n(body.size ?? 0),
        limit: n(body.limit ?? 0),
      });
    case "request_too_large":
      return t("common.errors.requestTooLarge", {
        size: bytes(body.limit ?? 0, locale),
      });
    case "invalid_text":
      return t("common.errors.hiddenCharacter");
    case "sso_kept_out":
    case "sso_last_password_keeper":
      return t(`auth.sso.administrator.${body.code}`);
    default:
      return null;
  }
}

/** 6000000 as "6 MB" ("6 Mo" in French), 65536 as "64 kB". */
function bytes(limit: number, locale: string): string {
  const mega = limit >= 1_000_000;
  const kilo = limit % 1024 === 0 ? 1024 : 1000;
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: mega ? "megabyte" : "kilobyte",
  }).format(Math.floor(limit / (mega ? 1_000_000 : kilo)));
}
