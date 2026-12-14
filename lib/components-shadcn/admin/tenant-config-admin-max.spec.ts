// @vitest-environment happy-dom
import { mount, flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createMemoryHistory } from "vue-router";
import { createI18n } from "vue-i18n";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TenantConfigEditPage from "./TenantConfigEditPage.vue";
import { useUserStore } from "../../stores/user-store";
import { DefaultService } from "../../openapi/core";
import enUS from "../i18n/en-US";

const schema = [
  {
    key: "storage",
    label: "Storage",
    description: "",
    type: "number" as const,
    defaultValue: "1000",
    adminMax: 1000,
    category: "Files",
  },
];

async function page(role: string, stored?: string) {
  useUserStore().setUser({ roles: [role] } as never);
  vi.spyOn(DefaultService, "getTenantConfigById").mockResolvedValue({
    id: "1",
    name: "storage",
    value: stored,
  } as never);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/new", component: TenantConfigEditPage },
      { path: "/:id/edit", component: TenantConfigEditPage },
    ],
  });
  await router.push(stored ? "/1/edit" : "/new?name=storage");
  const w = mount(TenantConfigEditPage, {
    props: { schema },
    global: {
      plugins: [
        router,
        createI18n({
          legacy: false,
          locale: "en-US",
          messages: { "en-US": enUS },
        }),
      ],
    },
  });
  await flushPromises();
  const blocked = async (value: string) => {
    await w.get("#value").setValue(value);
    return w.get("button[type=submit]").attributes("disabled") !== undefined;
  };
  return { w, blocked };
}

describe("a setting only a super admin sets above a number", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("stops an administrator at it, and says who can set more", async () => {
    const { w, blocked } = await page("CUSTOMER_ADMIN");
    expect(w.get("[data-test=config-admin-max]").text()).toBe(
      "At most 1,000. Only a super admin can set more."
    );
    expect(await blocked("1000")).toBe(false);
    expect(await blocked("1001")).toBe(true);
  });

  it("lets an administrator keep or lower what a super admin gave", async () => {
    const { blocked } = await page("ADMIN", "5000");
    expect(await blocked("5000")).toBe(false);
    expect(await blocked("4000")).toBe(false);
    expect(await blocked("5001")).toBe(true);
  });

  it("lets a super admin set any number", async () => {
    const { w, blocked } = await page("SUPER_ADMIN");
    expect(w.find("[data-test=config-admin-max]").exists()).toBe(false);
    expect(await blocked("500000")).toBe(false);
  });
});
