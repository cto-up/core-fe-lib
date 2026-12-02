import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import type { KratosSession } from "../core/kratos-service";

const getSession = vi.fn();
const getMeProfile = vi.fn();
vi.mock("../core/kratos-service", () => ({ kratosService: { getSession } }));
vi.mock("core-fe-lib/openapi/core", () => ({
  DefaultService: { getMeProfile },
}));

const session = (roles: string[], id = "u1") =>
  ({
    active: true,
    identity: {
      id,
      traits: { email: "u1@example.com" },
      metadata_public: {
        tenant_memberships: [
          { tenant_id: "other", roles: ["CUSTOMER_ADMIN"] },
          { tenant_id: "t1", roles },
        ],
      },
    },
  }) as unknown as KratosSession;

async function signedInAs(roles: string[]) {
  vi.resetModules();
  const { useUserStore } = await import("core-fe-lib/stores/user-store");
  const { useTenantStore } = await import("core-fe-lib/stores/tenant-store");
  const { refreshRoles, ROLE_REFRESH_INTERVAL_MS } =
    await import("./refresh-roles");
  useTenantStore().setTenant({ tenant_id: "t1" } as never);
  const store = useUserStore();
  store.setUser({ id: "u1", roles } as never);
  const setUser = vi.spyOn(store, "setUser");
  const later = () => vi.advanceTimersByTime(ROLE_REFRESH_INTERVAL_MS);
  return { store, setUser, refreshRoles, later };
}

describe("refreshRoles (office#423)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    getSession.mockReset();
    getMeProfile.mockReset().mockResolvedValue({ name: "U" });
  });

  it("puts this tenant's new roles in the store", async () => {
    const { store, refreshRoles, later } = await signedInAs(["USER"]);
    later();
    getSession.mockResolvedValue(session(["USER", "CUSTOMER_ADMIN"]));
    expect(await refreshRoles()).toBe(true);
    expect(getSession).toHaveBeenCalledWith({ force: true });
    expect(store.user?.roles).toEqual(["USER", "CUSTOMER_ADMIN"]);
  });

  it("takes roles away, down to none", async () => {
    const { store, refreshRoles, later } = await signedInAs(["USER"]);
    later();
    getSession.mockResolvedValue(session([]));
    expect(await refreshRoles()).toBe(true);
    expect(store.hasRole).toBe(false);
  });

  it("leaves the store alone when the roles are the same in another order", async () => {
    const { setUser, refreshRoles, later } = await signedInAs([
      "CUSTOMER_ADMIN",
      "USER",
    ]);
    later();
    getSession.mockResolvedValue(session(["USER", "CUSTOMER_ADMIN"]));
    expect(await refreshRoles()).toBe(false);
    expect(setUser).not.toHaveBeenCalled();
    expect(getMeProfile).not.toHaveBeenCalled();
  });

  it("reads once per interval, not just after the page load, and not per caller", async () => {
    const { refreshRoles, later } = await signedInAs(["USER"]);
    getSession.mockResolvedValue(session(["USER"]));
    await refreshRoles();
    expect(getSession).not.toHaveBeenCalled();
    later();
    await Promise.all([refreshRoles(), refreshRoles(), refreshRoles()]);
    expect(getSession).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["the network is down", () => Promise.reject(new Error("offline"))],
    ["the session ended", () => Promise.resolve(null)],
    [
      "another account signed in",
      () => Promise.resolve(session(["CUSTOMER_ADMIN"], "u2")),
    ],
  ])("changes nothing when %s", async (_, answer) => {
    const { setUser, refreshRoles, later } = await signedInAs(["USER"]);
    later();
    getSession.mockImplementation(answer);
    expect(await refreshRoles()).toBe(false);
    expect(setUser).not.toHaveBeenCalled();
  });
});
