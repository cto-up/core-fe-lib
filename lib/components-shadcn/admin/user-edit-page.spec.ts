// @vitest-environment happy-dom
import { defineComponent, h, inject } from "vue";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createMemoryHistory, createRouter } from "vue-router";
import { createI18n } from "vue-i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import UserEditPage from "./UserEditPage.vue";
import { registerModules } from "../shell/registry";
import type { HubModule, SaveCallback } from "../shell/types";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";

vi.mock("../../composables/useUrl", () => ({
  useUrl: () => ({ isTenantSubdomain: () => true }),
}));

const calls: unknown[][] = [];
let accepts = true;
let saving: () => Promise<void> = async () => {};
const Badge = defineComponent({
  props: { isNew: Boolean, name: { type: String, default: "" } },
  setup(props) {
    const refuse = inject<(ready: boolean) => void>("setComponentReadiness")!;
    inject<(c: SaveCallback) => void>("registerSaveCallback")!(
      async (phase, id) => {
        calls.push([phase, id]);
        if (phase === "validate") refuse(accepts);
        else await saving();
      }
    );
    return () => h("div", { "data-testid": "badge" }, props.name);
  },
});
const module = (more: Partial<HubModule>): HubModule => ({
  id: "badges",
  name: "Badges",
  navLinks: () => [],
  routes: () => ({ path: "/badges", redirect: "/" }),
  ...more,
});

async function open(path = "/users/new") {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/users", name: "users", component: { render: () => null } },
      { path: "/users/new", component: UserEditPage },
      { path: "/users/:id/edit", name: "edit-user", component: UserEditPage },
    ],
  });
  await router.push(path);
  const w = mount(
    { template: "<router-view />" },
    {
      global: {
        plugins: [
          router,
          createI18n({
            legacy: false,
            locale: "en-US",
            messages: { "en-US": enUS },
          }),
        ],
        stubs: { MemberDataRightsMenu: true },
      },
    }
  );
  await flushPromises();
  const check = async () => {
    await w.get("#email").setValue("cleo@acme.test");
    await w
      .findAll("button")
      .find((b) => b.text() === "Check")!
      .trigger("click");
    await flushPromises();
  };
  const submit = async () => {
    await w.get("form").trigger("submit");
    await flushPromises();
  };
  return { w, router, check, submit };
}

describe("the add user form and what modules add to it", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    calls.length = 0;
    accepts = true;
    saving = async () => {};
    registerModules([
      module({ userFormExtension: async () => ({ default: Badge }) }),
    ]);
    vi.spyOn(DefaultService, "checkUserExists").mockResolvedValue({
      exists: false,
    } as never);
    vi.spyOn(DefaultService, "addUser").mockResolvedValue({
      id: "u1",
    } as never);
  });
  afterEach(() => vi.restoreAllMocks());

  it("saves the part after the person, with their id, before leaving", async () => {
    let done = () => {};
    saving = () => new Promise((r) => (done = r));
    const { w, router, check, submit } = await open();
    expect(w.find('[data-testid="badge"]').exists()).toBe(false);
    await check();
    await w.get("#name").setValue("Cleo");
    expect(w.get('[data-testid="badge"]').text()).toBe("Cleo");
    await submit();
    await submit();
    expect(DefaultService.addUser).toHaveBeenCalledTimes(1);
    expect(calls).toEqual([
      ["validate", undefined],
      ["save", "u1"],
    ]);
    expect(router.currentRoute.value.path).toBe("/users/new");
    done();
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("users");
  });

  it("creates nobody when the part refuses", async () => {
    accepts = false;
    const { w, check, submit } = await open();
    await check();
    await w.get("#name").setValue("Cleo");
    await submit();
    expect(DefaultService.addUser).not.toHaveBeenCalled();
    accepts = true;
    await submit();
    expect(DefaultService.addUser).toHaveBeenCalledTimes(1);
  });

  it("never saves the part when the person was not saved", async () => {
    vi.mocked(DefaultService.addUser).mockRejectedValue(new Error("no"));
    const { w, router, check, submit } = await open();
    await check();
    await w.get("#name").setValue("Cleo");
    await submit();
    expect(calls).toEqual([["validate", undefined]]);
    expect(router.currentRoute.value.path).toBe("/users/new");
  });

  it("leaves even when a part fails to save", async () => {
    saving = () => Promise.reject(new Error("no"));
    const { w, router, check, submit } = await open();
    await check();
    await w.get("#name").setValue("Cleo");
    await submit();
    expect(router.currentRoute.value.name).toBe("users");
  });

  it("keeps the new-person form for an account found elsewhere", async () => {
    vi.mocked(DefaultService.checkUserExists).mockResolvedValue({
      exists: true,
      user: {
        id: "u7",
        name: "Cleo",
        email: "cleo@acme.test",
        tenantCount: 1,
        isMemberOfCurrentTenant: false,
      },
    } as never);
    vi.spyOn(DefaultService, "addUserMembership").mockResolvedValue({
      id: "u7",
    } as never);
    const { w, check, submit } = await open();
    await check();
    expect(w.text()).toContain("Add User");
    expect(w.text()).toContain("is a member of 1 organization(s)");
    expect(w.find('[role="switch"]').exists()).toBe(false);
    await submit();
    expect(DefaultService.addUserMembership).toHaveBeenCalledWith("u7", {
      roles: ["USER"],
    });
    expect(calls.at(-1)).toEqual(["save", "u7"]);
  });

  it("opens the person who is already a member", async () => {
    vi.mocked(DefaultService.checkUserExists).mockResolvedValue({
      exists: true,
      user: {
        id: "u8",
        name: "Ana",
        email: "ana@acme.test",
        isMemberOfCurrentTenant: true,
      },
    } as never);
    vi.spyOn(DefaultService, "getUserById").mockResolvedValue({
      id: "u8",
      name: "Ana",
      email: "ana@acme.test",
      roles: ["USER"],
      profile: { name: "Ana" },
    } as never);
    const { w, router, check } = await open();
    await check();
    await w.get("a").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/users/u8/edit");
    expect((w.get("#email-display").element as HTMLInputElement).value).toBe(
      "ana@acme.test"
    );
    expect(w.get("#name").attributes("disabled")).toBeUndefined();
  });

  it("says when a part cannot be loaded, and still saves the person", async () => {
    registerModules([
      module({ userFormExtension: () => Promise.reject(new Error("chunk")) }),
    ]);
    const { w, router, check, submit } = await open();
    await check();
    expect(w.find('[data-testid="user-form-part-missing"]').exists()).toBe(
      true
    );
    await w.get("#name").setValue("Cleo");
    await submit();
    expect(router.currentRoute.value.name).toBe("users");
  });

  it("is the plain form when no module adds to it", async () => {
    registerModules([module({})]);
    const { w, router, check, submit } = await open();
    await check();
    expect(w.find('[data-testid="user-form-part-missing"]').exists()).toBe(
      false
    );
    await w.get("#name").setValue("Cleo");
    await submit();
    expect(router.currentRoute.value.name).toBe("users");
  });
});
