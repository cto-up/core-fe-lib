import { describe, expect, it } from "vitest";
import {
  redactUrl,
  scrubBreadcrumb,
  scrubEvent,
  scrubSpan,
} from "./telemetry-redact";

// Capability links carry their credential in the path, recovery and
// verification links in the query: Sentry must receive neither (hub#783).
const APPROVAL =
  "https://acme.t.test/external/approvals/kJ7f-Qx2LmN9pR4sTvW8yZaBcDeFgHiJkLmNoPqRsTu";
const RECOVERY = "https://auth.t.test/recovery?flow=f1&token=QSECRET4";

describe("redactUrl", () => {
  it("replaces a capability token in the path", () => {
    expect(redactUrl(APPROVAL)).toBe(
      "https://acme.t.test/external/approvals/:token"
    );
    expect(redactUrl("/external/forms/abc123/x?y=1")).toBe(
      "/external/forms/:token/x?y=1"
    );
    expect(redactUrl("/public-api/v1/agent/external/approvals/abc")).toBe(
      "/public-api/v1/agent/external/approvals/:token"
    );
  });

  it("replaces credential query values and keeps the rest", () => {
    expect(redactUrl(RECOVERY)).toBe(
      "https://auth.t.test/recovery?flow=f1&token=[redacted]"
    );
    expect(redactUrl("/verify?code=123456&return_to=%2Fhome")).toBe(
      "/verify?code=[redacted]&return_to=%2Fhome"
    );
  });

  it("leaves an ordinary URL alone", () => {
    expect(redactUrl("/agent/runs/42?tab=steps")).toBe(
      "/agent/runs/42?tab=steps"
    );
  });
});

describe("Sentry payloads", () => {
  it("scrub every place an event carries a URL", () => {
    const ev = scrubEvent({
      transaction: "/external/approvals/SECRET1",
      request: { url: APPROVAL, query_string: "flow=f&token=SECRET2" },
      tags: { route: "/recovery?token=SECRET3" },
      contexts: {
        trace: { data: { "url.full": RECOVERY, "http.url": APPROVAL } },
      },
      breadcrumbs: [
        {
          category: "navigation",
          data: { from: "/x", to: "/external/forms/SECRET5" },
        },
        {
          category: "fetch",
          data: { url: "/public-api/v1/agent/external/approvals/SECRET6" },
        },
        { message: "went to /external/approvals/SECRET7" },
      ],
      spans: [
        {
          description: "GET /external/approvals/SECRET8",
          data: { url: RECOVERY },
        },
      ],
    });
    expect(JSON.stringify(ev)).not.toMatch(/SECRET|kJ7f|QSECRET/);
    expect(ev.request.query_string).toBe("flow=f&token=[redacted]");
  });

  it("scrub a span and a breadcrumb on their own hooks", () => {
    expect(
      scrubSpan({
        description: "GET /external/forms/SECRET",
        data: { "url.full": RECOVERY },
      })
    ).toEqual({
      description: "GET /external/forms/:token",
      data: {
        "url.full": "https://auth.t.test/recovery?flow=f1&token=[redacted]",
      },
    });
    expect(
      JSON.stringify(scrubBreadcrumb({ data: { to: APPROVAL } }))
    ).not.toContain("kJ7f");
  });
});
