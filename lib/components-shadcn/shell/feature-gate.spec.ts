import { describe, expect, it } from "vitest";
import { Role } from "../../openapi/core/models/Role";
import { hasRequiredFeature, isModuleEnabledForUser } from "./feature-gate";
import type { HubModule } from "./types";

const module = (over: Partial<HubModule> = {}): HubModule => ({
  id: "test",
  name: "Test",
  navLinks: () => [],
  routes: () => ({ path: "/test", children: [] }),
  ...over,
});
const all = () => true;

describe("hasRequiredFeature", () => {
  it("passes when nothing is required", () => {
    expect(hasRequiredFeature(undefined, undefined)).toBe(true);
    expect(hasRequiredFeature([], {})).toBe(true);
  });
  it("needs a single feature on", () => {
    expect(hasRequiredFeature("agent", { agent: true })).toBe(true);
    expect(hasRequiredFeature("agent", { agent: false })).toBe(false);
    expect(hasRequiredFeature("agent", undefined)).toBe(false);
  });
  it("needs any one of a list on", () => {
    expect(hasRequiredFeature(["agent", "workflow"], { workflow: true })).toBe(
      true
    );
    expect(hasRequiredFeature(["agent", "workflow"], { lms: true })).toBe(
      false
    );
  });
});

describe("isModuleEnabledForUser", () => {
  it("hides a module whose features are all off, whatever the role", () => {
    const m = module({ requiredFeature: ["agent", "workflow"] });
    expect(isModuleEnabledForUser(m, { agent: false }, all)).toBe(false);
    expect(isModuleEnabledForUser(m, { agent: true }, all)).toBe(true);
  });
  it("still checks the privilege once a feature is on", () => {
    const m = module({
      requiredFeature: ["agent"],
      requiredPrivilege: Role.ADMIN,
    });
    expect(isModuleEnabledForUser(m, { agent: true }, () => false)).toBe(false);
  });
});
