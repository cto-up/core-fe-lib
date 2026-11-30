/**
 * Credentials that travel in a URL, removed before anything reaches telemetry
 * (Sentry events, spans, breadcrumbs, the route tag): agent-lib's capability
 * links carry their token in the path (`/external/approvals/<token>`,
 * `/external/forms/<token>`), Kratos recovery and verification links theirs in
 * the query (`token=`, `code=`). hub#783; core-lib's RedactURL does the same
 * for the backend's access log.
 */
const CAPABILITY_PATH = /(\/external\/(?:approvals|forms))\/[^/?#\s"]+/g;
const SECRET_QUERY =
  /([?&](?:token|code|access_token|refresh_token|id_token|secret|password|key)=)[^&#\s"]*/gi;

export function redactUrl(s: string): string {
  return s
    .replace(CAPABILITY_PATH, "$1/:token")
    .replace(SECRET_QUERY, "$1[redacted]");
}

type Bag = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? redactUrl(v) : v);

function scrubBag(bag: unknown): void {
  if (!bag || typeof bag !== "object") return;
  for (const [k, v] of Object.entries(bag as Bag)) {
    if (typeof v === "string") (bag as Bag)[k] = redactUrl(v);
  }
}

export function scrubBreadcrumb<T>(crumb: T): T {
  const b = crumb as Bag;
  if (b.message) b.message = str(b.message);
  scrubBag(b.data);
  return crumb;
}

export function scrubSpan<T>(span: T): T {
  const s = span as Bag;
  if (s.description) s.description = str(s.description);
  scrubBag(s.data);
  return span;
}

/** Every URL-bearing field of a Sentry error or transaction event. */
export function scrubEvent<T>(event: T): T {
  const e = event as Bag;
  if (e.transaction) e.transaction = str(e.transaction);
  const req = e.request as Bag | undefined;
  if (req) {
    if (req.url) req.url = str(req.url);
    if (typeof req.query_string === "string") {
      req.query_string = redactUrl(`?${req.query_string}`).slice(1);
    }
    scrubBag(req.headers);
  }
  scrubBag(e.tags);
  const ctx = e.contexts as Bag | undefined;
  for (const c of Object.values(ctx ?? {})) {
    scrubBag(c);
    scrubBag((c as Bag | undefined)?.data);
  }
  (e.breadcrumbs as unknown[] | undefined)?.forEach(scrubBreadcrumb);
  (e.spans as unknown[] | undefined)?.forEach(scrubSpan);
  return event;
}
