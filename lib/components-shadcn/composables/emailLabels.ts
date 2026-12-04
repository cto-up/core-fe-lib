type Translate = (key: string, named?: Record<string, unknown>) => string;

export function emailKindLabel(
  kind: string,
  t: Translate,
  te: (key: string) => boolean
): string {
  const key = `core.emailActivity.kinds.${kind.replace(/\./g, "_")}`;
  return te(key) ? t(key) : kind;
}

/** What the API adds to a write that also sends an email. */
interface EmailOutcome {
  email_sent?: boolean;
  email_code?: string;
  email_since?: string;
  email_site?: string;
}

/**
 * Why nobody was told of what was just saved, and what to do instead; null when
 * the email left, or none was due.
 */
export function emailNotSent(
  result: unknown,
  t: Translate,
  locale: string
): string | null {
  const outcome = (result ?? {}) as EmailOutcome;
  if (outcome.email_sent !== false) return null;
  const known = [
    "sender_stopped",
    "daily_limit",
    "address_bounced",
    "address_complained",
  ];
  const code =
    outcome.email_code && known.includes(outcome.email_code)
      ? outcome.email_code
      : "other";
  return t(`core.emailNotSent.${code}`, {
    site: outcome.email_site || window.location.host,
    date: outcome.email_since
      ? new Date(outcome.email_since).toLocaleDateString(locale, {
          dateStyle: "long",
        })
      : "",
  });
}
