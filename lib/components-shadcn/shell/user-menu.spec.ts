import { beforeEach, describe, expect, it, vi } from "vitest";
import { Role } from "../../openapi/core/models/Role";
import { registerModules } from "./registry";
import { useShellUserMenu } from "./nav-factory";
import type { HubModule } from "./types";

const privileges = new Set<Role>();
vi.mock("vue-i18n", () => ({ useI18n: () => ({ t: (k: string) => k }) }));
vi.mock("../../stores/user-store", () => ({
  useUserStore: () => ({ hasPrivilege: (r: Role) => privileges.has(r) }),
}));
vi.mock("../../stores/tenant-store", () => ({
  useTenantStore: () => ({ tenant: { features: { sold: true } } }),
}));
vi.mock("../../composables/useUrl", () => ({
  useUrl: () => ({ isTenantSubdomain: () => true }),
}));

const module = (id: string, more: Partial<HubModule> = {}): HubModule => ({
  id,
  name: id,
  navLinks: () => [],
  routes: () => ({ path: `/${id}`, redirect: "/" }),
  userMenuLinks: (ctx) => [{ title: ctx.t(id), icon: "plug", link: `/${id}` }],
  ...more,
});

describe("what modules add to the user menu (office#438)", () => {
  beforeEach(() => privileges.clear());

  it("follows registration order and the module's own gates", () => {
    registerModules([
      module("a"),
      module("none", { userMenuLinks: undefined }),
      module("unsold", { requiredFeature: "unsold" }),
      module("sold", { requiredFeature: "sold" }),
      module("admins", { requiredPrivilege: Role.ADMIN }),
    ]);
    expect(useShellUserMenu().value.map((l) => l.title)).toEqual(["a", "sold"]);

    privileges.add(Role.ADMIN);
    expect(useShellUserMenu().value.map((l) => l.link)).toEqual([
      "/a",
      "/sold",
      "/admins",
    ]);
  });
});
