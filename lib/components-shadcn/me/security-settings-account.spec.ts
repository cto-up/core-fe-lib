// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createI18n } from "vue-i18n";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SecuritySettingsPage from "./SecuritySettingsPage.vue";
import { useUserStore } from "../../stores/user-store";
import type { LoggedUser } from "../../models/logged-user";
import enUS from "../i18n/en-US";

const { route, signMeOut } = vi.hoisted(() => ({
  route: { query: {} as Record<string, unknown>, fullPath: "" },
  signMeOut: vi.fn(),
}));
vi.mock("vue-router", async (original) => ({
  ...(await original<typeof import("vue-router")>()),
  useRoute: () => route,
}));
vi.mock("../../authentication/vue/use-kratos-auth", () => ({
  useKratosAuth: () => ({ signMeOut }),
}));

function open(query: string) {
  route.query = Object.fromEntries(new URLSearchParams(query));
  route.fullPath = `/user/me/security${query && `?${query}`}`;
  return mount(SecuritySettingsPage, {
    global: {
      plugins: [
        createI18n({
          legacy: false,
          locale: "en-US",
          messages: { "en-US": enUS },
        }),
      ],
      stubs: { MFASettings: { template: '<div data-test="settings" />' } },
    },
  });
}

describe("the security page and the account the app uses (office#430)", () => {
  beforeEach(() => {
    signMeOut.mockReset();
    setActivePinia(createPinia());
    useUserStore().setUser({ id: "b", email: "b@acme.test" } as LoggedUser);
  });

  it("shows the settings and whose they are when no account is named", () => {
    const w = open("");
    expect(w.find('[data-test="settings"]').exists()).toBe(true);
    expect(w.text()).toContain("b@acme.test");
  });

  it("shows the settings to the account the app names", () => {
    const w = open("account=b");
    expect(w.find('[data-test="settings"]').exists()).toBe(true);
    expect(w.find('[data-test="switch-account"]').exists()).toBe(false);
  });

  it("shows another account no settings, only who is signed in and the way out", async () => {
    const w = open("account=a");
    expect(w.find('[data-test="settings"]').exists()).toBe(false);
    expect(w.text()).toContain("b@acme.test");

    await w.find('[data-test="switch-account"]').trigger("click");
    await flushPromises();
    expect(signMeOut).toHaveBeenCalledWith({
      from: "/user/me/security?account=a",
    });
  });

  it("says a second factor is required, and leads back", async () => {
    const assign = vi
      .spyOn(globalThis.location, "assign")
      .mockImplementation(() => {});
    const w = open("from=/office/teams");
    expect(w.find('[data-test="settings"]').exists()).toBe(true);
    await w.get('[data-test="second-factor-continue"]').trigger("click");
    expect(assign).toHaveBeenCalledWith("/office/teams");
    assign.mockRestore();
  });

  it("leads nowhere outside the organization", () => {
    const w = open("from=https://evil.example");
    expect(w.find('[data-test="second-factor-required"]').exists()).toBe(false);
  });
});
