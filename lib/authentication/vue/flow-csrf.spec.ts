import { describe, it, expect } from "vitest";
import { flowCsrfToken } from "./use-kratos-auth";
import type { KratosFlow } from "../core/kratos-service";

const flow = (type: string, csrf?: string) =>
  ({
    id: "f1",
    type,
    ui: {
      nodes: csrf ? [{ attributes: { name: "csrf_token", value: csrf } }] : [],
    },
  }) as unknown as KratosFlow;

describe("flowCsrfToken (office#59)", () => {
  it("reads a browser flow's token", () => {
    expect(flowCsrfToken(flow("browser", "tok"), "login")).toBe("tok");
  });
  it("refuses a browser flow without one", () => {
    expect(() => flowCsrfToken(flow("browser"), "login")).toThrow(
      "CSRF token not found in login flow"
    );
  });
  it("needs none in an API flow: the native app sets no cookie", () => {
    expect(flowCsrfToken(flow("api"), "login")).toBe("");
  });
});
