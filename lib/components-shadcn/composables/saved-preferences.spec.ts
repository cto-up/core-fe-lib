// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick } from "vue";
import { mount, flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";

// office#908: a signed-in user's theme and language are saved on the profile,
// and the profile's win over this browser's on the next device.

const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
});

const api = vi.hoisted(() => ({
  update: vi.fn(),
  profile: vi.fn(),
  loggedIn: true,
  locale: { value: "en-US" },
}));
vi.mock("../../openapi/core/services/MeService", () => ({
  MeService: { updateMePreferences: api.update },
}));
vi.mock("../../openapi/core/services/DefaultService", () => ({
  DefaultService: { getMeProfile: api.profile },
}));
vi.mock("../../stores/user-store", () => ({
  useUserStore: () => ({ isLogged: api.loggedIn }),
}));
vi.mock("vue-i18n", () => ({
  useI18n: () => ({
    t: (k: string) => k,
    locale: api.locale,
    getLocaleMessage: () => ({ common: {} }),
    setLocaleMessage: vi.fn(),
  }),
}));
vi.mock("../i18n/supported-locales", () => ({
  getDefaultLocale: () => "en-US",
  getSupportedLocales: () => [
    { value: "en-US", label: "English" },
    { value: "fr", label: "Français" },
  ],
}));
vi.mock("../themes", () => ({ applyTheme: vi.fn() }));

import { useAppStore } from "../stores/app-store";
import { useLocaleSwitch } from "./useLocaleSwitch";
import { useSavedPreferences } from "./useSavedPreferences";

function withSetup<T>(fn: () => T): T {
  let out!: T;
  mount(defineComponent({ setup: () => ((out = fn()), () => h("div")) }));
  return out;
}

beforeEach(() => {
  setActivePinia(createPinia());
  store.clear();
  api.update.mockReset().mockResolvedValue({});
  api.profile.mockReset();
  api.loggedIn = true;
  api.locale.value = "en-US";
});

describe("a choice made while signed in is saved on the profile", () => {
  it("sends the theme and the language", async () => {
    await useAppStore().setThemePreference("dark");
    await withSetup(useLocaleSwitch).switchLocale("fr");
    expect(api.update.mock.calls).toEqual([
      [{ theme: "dark" }],
      [{ locale: "fr" }],
    ]);
    expect(store.get("dark-mode")).toBe("true");
    expect(store.get("user-locale")).toBe("fr");
  });

  it("signed out, stays in this browser only", async () => {
    api.loggedIn = false;
    await useAppStore().setThemePreference("light");
    await withSetup(useLocaleSwitch).switchLocale("fr");
    expect(api.update).not.toHaveBeenCalled();
    expect(store.get("dark-mode")).toBe("false");
  });
});

describe("the profile's choice wins on another device", () => {
  it("applies the saved theme and language over this browser's, without sending them back", async () => {
    store.set("dark-mode", "false");
    store.set("user-locale", "en-US");
    api.profile.mockResolvedValue({ name: "Ada", theme: "dark", locale: "fr" });
    withSetup(() => useSavedPreferences(() => "ada"));
    await flushPromises();
    await nextTick();
    expect(useAppStore().themePreference).toBe("dark");
    expect(store.get("dark-mode")).toBe("true");
    expect(api.locale.value).toBe("fr");
    expect(store.get("user-locale")).toBe("fr");
    expect(api.update).not.toHaveBeenCalled();
  });

  it("ignores a language the app does not ship, and does nothing before sign-in", async () => {
    api.profile.mockResolvedValue({ name: "Ada", locale: "pt-BR" });
    withSetup(() => useSavedPreferences(() => "ada"));
    await flushPromises();
    expect(api.locale.value).toBe("en-US");
    expect(store.has("user-locale")).toBe(false);

    api.profile.mockClear();
    withSetup(() => useSavedPreferences(() => undefined));
    await flushPromises();
    expect(api.profile).not.toHaveBeenCalled();
  });
});
