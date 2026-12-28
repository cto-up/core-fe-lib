// @vitest-environment happy-dom
import { mount, flushPromises } from "@vue/test-utils";
import { computed, h } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createMemoryHistory } from "vue-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MainAppLayout from "./MainAppLayout.vue";
import AppSidebar from "../primitives/AppSidebar.vue";
import { useAppStore } from "../stores/app-store";

/**
 * `autoCloseNav` (office#104): opt-in collapse of the desktop sidebar once a
 * leaf link is activated. Default keeps it open; a section header never
 * closes it.
 */

const openAll = vi.hoisted(() => vi.fn());

// Node's own (file-less) localStorage global shadows happy-dom's and has no methods.
const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
});

vi.mock("vue-i18n", () => ({ useI18n: () => ({ t: (k: string) => k }) }));
vi.mock("../../stores/user-store", () => ({
  useUserStore: () => ({
    isLogged: true,
    hasRole: true,
    isSuperAdmin: false,
    user: { email: "a@b.c", roles: [] },
    hasPrivilege: () => false,
  }),
}));
vi.mock("../../authentication/vue", () => ({
  useKratosAuth: () => ({ signMeOut: vi.fn() }),
}));
vi.mock("../../composables/useUrl", () => ({
  useUrl: () => ({ isTenantSubdomain: () => true }),
}));
vi.mock("../composables/useLoggedUser", () => ({
  default: () => ({ getUserPictureURL: () => "" }),
}));
vi.mock("../composables/useAppNav", () => ({
  useAppNav: () => ({
    menuLinks: computed(() => [
      {
        title: "Work",
        icon: "work",
        items: [
          { title: "Boards", link: "/boards" },
          { title: "Chat", link: "/chat" },
          { title: "Notebooks", link: "/kb", panel: "notebooks" },
          { title: "All apps", action: openAll, separated: true },
        ],
      },
    ]),
    topSection: computed(() => undefined),
    trailingSections: computed(() => []),
    subGroups: computed(() => []),
    canAccess: () => true,
  }),
}));

const Icon = () => h("i");

async function mountLayout(props: Record<string, unknown> = {}) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:p(.*)*", component: { render: () => h("p", "page") } }],
  });
  await router.push("/boards");
  const wrapper = mount(MainAppLayout, {
    props: { resolveIcon: () => Icon, ...props },
    attachTo: document.body,
    global: { plugins: [router], stubs: { AppMainNavbar: true } },
  });
  await flushPromises();
  return { wrapper, router };
}

const aside = () => document.body.querySelector("aside")!;
const leaf = (title: string) =>
  [...aside().querySelectorAll("a")].find(
    (a) => a.textContent?.trim() === title
  )!;
const sectionHeader = (title: string) =>
  [...aside().querySelectorAll("button")].find((b) =>
    b.textContent?.includes(title)
  )!;

describe("MainAppLayout autoCloseNav", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1280,
    });
  });
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("keeps the sidebar open after a leaf click by default", async () => {
    const { router } = await mountLayout();
    leaf("Chat").click();
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/chat");
    expect(useAppStore().sidebarExpand).toBe(true);
  });

  it("collapses the sidebar and focuses main after a leaf click", async () => {
    const { router } = await mountLayout({ autoCloseNav: true });
    leaf("Chat").click();
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/chat");
    expect(useAppStore().sidebarExpand).toBe(false);
    expect(document.activeElement?.tagName).toBe("MAIN");
  });

  it("keeps the sidebar open after a click on an entry with a panel", async () => {
    const { router } = await mountLayout({ autoCloseNav: true });
    leaf("Notebooks").click();
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/kb");
    expect(useAppStore().sidebarExpand).toBe(true);
    expect(aside().querySelector("#sidebar-panel-notebooks")).not.toBeNull();
  });

  it("runs an entry's action once, with the sidebar as it was", async () => {
    const { router } = await mountLayout({ autoCloseNav: true });
    openAll.mockClear();
    const row = sectionHeader("All apps");
    row.focus();
    row.click();
    await flushPromises();
    expect(openAll).toHaveBeenCalledTimes(1);
    expect(router.currentRoute.value.path).toBe("/boards");
    expect(useAppStore().sidebarExpand).toBe(true);
    expect(document.activeElement).toBe(row);
  });

  it("closes the phone menu before an entry's action", async () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 375,
    });
    window.dispatchEvent(new Event("resize"));
    const { wrapper } = await mountLayout();
    wrapper
      .findComponent({ name: "AppMainNavbar" })
      .vm.$emit("toggle-mobile-sidebar");
    await flushPromises();
    const open = () => wrapper.findComponent(AppSidebar).props("mobileOpen");
    expect(open()).toBe(true);
    let then: unknown;
    openAll.mockImplementationOnce(() => (then = open()));
    sectionHeader("All apps").click();
    await flushPromises();
    expect(then).toBe(false);
  });

  it("keeps the sidebar open when a section header is toggled", async () => {
    await mountLayout({ autoCloseNav: true });
    sectionHeader("Work").click();
    await flushPromises();
    expect(useAppStore().sidebarExpand).toBe(true);
  });

  it("closes the phone menu on any navigation", async () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 375,
    });
    window.dispatchEvent(new Event("resize"));
    const { wrapper, router } = await mountLayout();
    wrapper
      .findComponent({ name: "AppMainNavbar" })
      .vm.$emit("toggle-mobile-sidebar");
    await flushPromises();
    expect(wrapper.findComponent(AppSidebar).props("mobileOpen")).toBe(true);
    await router.push("/kb/p/start");
    await flushPromises();
    expect(wrapper.findComponent(AppSidebar).props("mobileOpen")).toBe(false);
  });
});

describe("MainAppLayout docsUrl", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1280,
    });
  });
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("adds no row to the sidebar, which keeps Help & contact (office#1242)", async () => {
    await mountLayout({
      docsUrl: "https://docs.office.test/",
      support: { domain: "office.test" },
    });
    expect(aside().querySelector('a[href^="https://docs."]')).toBeNull();
    expect(aside().textContent).toContain("support.fab");
  });
});
