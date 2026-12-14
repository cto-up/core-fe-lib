// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createI18n } from "vue-i18n";
import { createMemoryHistory, createRouter } from "vue-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TenantEditPage from "./TenantEditPage.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";

// office#862: the form takes the names the server takes, 1 to 128 characters.
async function saveNamed(name: string) {
  const add = vi
    .spyOn(DefaultService, "addTenant")
    .mockResolvedValue({ id: "1" } as never);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: { render: () => null } },
      {
        path: "/tenants",
        name: "super-admin-tenants",
        component: { render: () => null },
      },
    ],
  });
  await router.push("/");
  const i18n = createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": enUS },
  });
  const w = mount(TenantEditPage, { global: { plugins: [router, i18n] } });
  await flushPromises();
  await w.get("#name").setValue(name);
  await w.get("#subdomain").setValue("acme");
  await w.get("form").trigger("submit");
  await flushPromises();
  return { add, w };
}

describe("organisation form", () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => vi.restoreAllMocks());

  it.each(["I", "IBM", "a".repeat(128), "😀".repeat(128), "École & Cie"])(
    "saves the name as typed: %s",
    async (name) => {
      const { add } = await saveNamed(name);
      expect(add).toHaveBeenCalledWith(expect.objectContaining({ name }));
    }
  );

  it.each([
    ["a".repeat(129), "Maximum length: 128"],
    ["", "This field is required"],
  ])("refuses %s and says why", async (name, why) => {
    const { add, w } = await saveNamed(name);
    expect(add).not.toHaveBeenCalled();
    expect(w.text()).toContain(why);
  });
});
