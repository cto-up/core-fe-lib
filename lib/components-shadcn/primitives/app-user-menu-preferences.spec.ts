// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { h } from "vue";
import AppUserMenu from "./AppUserMenu.vue";
import AppMainNavbar from "./AppMainNavbar.vue";

// #907: signed in, theme and language move from the bar into the avatar menu.

const { switchLocale, startup } = vi.hoisted(() => ({
  switchLocale: vi.fn(),
  startup: vi.fn(),
}));
vi.mock("vue-i18n", () => ({ useI18n: () => ({ t: (k: string) => k }) }));
vi.mock("../composables/useLocaleSwitch", async () => {
  const { ref } = await import("vue");
  return {
    useLocaleSwitch: () => ({
      locale: ref("fr"),
      localeOptions: [
        { value: "en-US", label: "English" },
        { value: "fr", label: "Français" },
      ],
      switchLocale,
    }),
  };
});
vi.mock("../composables/useStartupLocale", () => ({
  useStartupLocale: startup,
}));

// The radix menu renders its content only when opened by a pointer; plain
// wrappers show every item so the test reads them.
const plain = (name: string) => ({
  name,
  props: ["modelValue", "value"],
  emits: ["update:modelValue"],
  setup:
    (_: unknown, { slots }: { slots: Record<string, () => unknown> }) =>
    () =>
      h("div", { "data-stub": name }, slots.default?.()),
});
const stubs = Object.fromEntries(
  [
    "DropdownMenu",
    "DropdownMenuTrigger",
    "DropdownMenuContent",
    "DropdownMenuItem",
    "DropdownMenuSeparator",
    "DropdownMenuSub",
    "DropdownMenuSubTrigger",
    "DropdownMenuSubContent",
    "DropdownMenuRadioGroup",
    "DropdownMenuRadioItem",
  ].map((n) => [n, plain(n)])
);

const menu = (props: Record<string, unknown> = {}) =>
  mount(AppUserMenu, { props: { items: [], ...props }, global: { stubs } });

describe("AppUserMenu: theme and language submenus", () => {
  it("shows neither unless asked", () => {
    const w = menu();
    expect(w.find('[data-test="user-menu-theme"]').exists()).toBe(false);
    expect(w.find('[data-test="user-menu-language"]').exists()).toBe(false);
  });

  it("lists the three themes with the current one checked, and emits a choice", async () => {
    const w = menu({ showTheme: true, themePreference: "dark" });
    expect(w.find('[data-test="user-menu-theme"]').text()).toContain(
      "layout.header.theme"
    );
    for (const t of ["light", "dark", "system"]) {
      expect(w.find(`[data-test="user-menu-theme-${t}"]`).exists()).toBe(true);
    }
    const group = w.findAllComponents({ name: "DropdownMenuRadioGroup" })[0];
    expect(group.props("modelValue")).toBe("dark");
    group.vm.$emit("update:modelValue", "light");
    expect(w.emitted("update:themePreference")).toEqual([["light"]]);
  });

  it("lists the supported locales with the current one checked, and switches", () => {
    const w = menu({ showLanguage: true });
    expect(w.find('[data-test="user-menu-language-en-US"]').text()).toBe(
      "English"
    );
    const group = w.findAllComponents({ name: "DropdownMenuRadioGroup" })[0];
    expect(group.props("modelValue")).toBe("fr");
    group.vm.$emit("update:modelValue", "en-US");
    expect(switchLocale).toHaveBeenCalledWith("en-US");
  });
});

describe("AppMainNavbar: where the controls are", () => {
  const bar = (isLoggedIn: boolean) =>
    mount(AppMainNavbar, {
      props: { navWidth: 0, isLoggedIn, themePreference: "dark" },
      global: {
        stubs: { LanguageSwitcher: true, ThemeSwitch: true, AppUserMenu: true },
      },
    });

  it("signed in: no bar icons, the menu carries both, and the bar applies the startup locale", () => {
    startup.mockClear();
    const w = bar(true);
    expect(w.findComponent({ name: "LanguageSwitcher" }).exists()).toBe(false);
    expect(w.findComponent({ name: "ThemeSwitch" }).exists()).toBe(false);
    const m = w.findComponent({ name: "AppUserMenu" });
    expect(m.props()).toMatchObject({
      showLanguage: true,
      showTheme: true,
      themePreference: "dark",
    });
    m.vm.$emit("update:themePreference", "system");
    expect(w.emitted("update:themePreference")).toEqual([["system"]]);
    expect(startup).toHaveBeenCalledOnce();
  });

  it("signed out: the language picker and theme toggle stay in the bar", () => {
    startup.mockClear();
    const w = bar(false);
    expect(w.findComponent({ name: "LanguageSwitcher" }).exists()).toBe(true);
    expect(w.findComponent({ name: "ThemeSwitch" }).exists()).toBe(true);
    expect(startup).not.toHaveBeenCalled();
  });
});
