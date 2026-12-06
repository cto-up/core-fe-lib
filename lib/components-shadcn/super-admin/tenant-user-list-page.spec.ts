// @vitest-environment happy-dom
import { mount, flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createMemoryHistory } from "vue-router";
import { createI18n } from "vue-i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import UserListPage from "./UserListPage.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import type { User } from "../../openapi/core/models/User";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";

// Removing a member keeps the row as inactive. The list returns it, and the
// detail endpoint does not — so the page must say "Removed" and not open it.
const users = [
  {
    id: "ada",
    name: "Ada",
    email: "ada@x.test",
    roles: [],
    membership_status: "active",
  },
  {
    id: "jean",
    name: "Jean",
    email: "jean@x.test",
    roles: [],
    membership_status: "inactive",
  },
] as unknown as User[];

async function mountPage() {
  vi.spyOn(DefaultService, "listUsersFromSuperAdmin").mockResolvedValue(
    users as never
  );
  vi.spyOn(DefaultService, "getTenantById").mockResolvedValue({
    name: "Kodo",
  } as never);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: "/super-admin/tenants/:tenantid/users",
        component: { render: () => null },
      },
      {
        path: "/super-admin/tenants/:tenantid/users/:id",
        name: "super-admin-edit-user",
        component: { render: () => null },
      },
      { path: "/:p(.*)*", component: { render: () => null } },
    ],
  });
  await router.push("/super-admin/tenants/t1/users");
  const i18n = createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": enUS, fr },
  });
  const wrapper = mount(UserListPage, { global: { plugins: [router, i18n] } });
  await flushPromises();
  return { wrapper, router };
}

describe("super-admin tenant user list", () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => vi.restoreAllMocks());

  it("marks a removed member and does not open it", async () => {
    const { wrapper, router } = await mountPage();
    const removed = wrapper.get('[data-testid="user-row-jean"]');
    expect(removed.text()).toContain("Removed");

    await removed.trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.name).not.toBe("super-admin-edit-user");
  });

  it("still opens an active member", async () => {
    const { wrapper, router } = await mountPage();
    const active = wrapper.get('[data-testid="user-row-ada"]');
    expect(active.text()).toContain("Active");

    await active.trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.params.id).toBe("ada");
  });

  it("reactivates a removed member, then reloads", async () => {
    const reactivate = vi
      .spyOn(DefaultService, "reactivateUserFromSuperAdmin")
      .mockResolvedValue(undefined as never);
    const { wrapper } = await mountPage();
    const list = vi.mocked(DefaultService.listUsersFromSuperAdmin);
    const before = list.mock.calls.length;

    const button = wrapper
      .get('[data-testid="user-row-jean"]')
      .findAll("button")
      .find((b) => b.text().includes("Reactivate"))!;
    await button.trigger("click");
    await flushPromises();

    expect(reactivate).toHaveBeenCalledWith("t1", "jean");
    expect(list.mock.calls.length).toBeGreaterThan(before);
  });

  it("offers to erase a removed member, behind a confirmation", async () => {
    const { wrapper } = await mountPage();
    const button = wrapper
      .get('[data-testid="user-row-jean"]')
      .findAll("button")
      .find((b) => b.text().includes("Erase data"))!;
    await button.trigger("click");
    await flushPromises();
    expect(document.body.textContent).toContain(
      "Erase Jean's data in this organization?"
    );
    expect(wrapper.get('[data-testid="user-row-ada"]').text()).not.toContain(
      "Erase data"
    );
    wrapper.unmount();
  });
});
