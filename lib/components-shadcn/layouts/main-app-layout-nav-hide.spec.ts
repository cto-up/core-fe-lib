// @vitest-environment happy-dom
import { mount, flushPromises } from "@vue/test-utils";
import { computed, h } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createMemoryHistory } from "vue-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MainAppLayout from "./MainAppLayout.vue";

/**
 * On a phone the top bar hides when the PAGE scrolls down, and is back on
 * every page the user opens.
 */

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
    menuLinks: computed(() => []),
    topSection: computed(() => undefined),
    trailingSections: computed(() => []),
    subGroups: computed(() => []),
    canAccess: () => true,
  }),
}));

const WINDOW = 800;

async function mountLayout() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:p(.*)*", component: { render: () => h("p", "page") } }],
  });
  await router.push("/chat/sales");
  const shell = document.createElement("div");
  document.body.appendChild(shell);
  const wrapper = mount(MainAppLayout, {
    props: { resolveIcon: () => () => h("i") },
    attachTo: shell,
    global: { plugins: [router], stubs: { AppMainNavbar: true } },
  });
  await flushPromises();
  const main = wrapper.find("main").element;
  const shift = () =>
    main
      .closest<HTMLElement>(".min-h-screen")!
      .style.getPropertyValue("--app-nav-shift");
  return { wrapper, router, shell, main, shift };
}

function scroller(parent: Element, height: number) {
  const el = document.createElement("div");
  parent.appendChild(el);
  return sized(el, height);
}

function sized(el: HTMLElement, height: number) {
  Object.defineProperty(el, "clientHeight", { value: height });
  Object.defineProperty(el, "scrollHeight", { value: 5000 });
  return el;
}

async function scrollTo(el: HTMLElement, top: number) {
  el.scrollTop = top;
  el.dispatchEvent(new Event("scroll"));
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  await flushPromises();
}

describe("MainAppLayout top bar on a phone", () => {
  let mounted: Awaited<ReturnType<typeof mountLayout>>;
  beforeEach(async () => {
    setActivePinia(createPinia());
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 390,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: WINDOW,
    });
    mounted = await mountLayout();
  });
  afterEach(() => {
    mounted.wrapper.unmount();
    document.body.innerHTML = "";
  });

  it("hides when the shell that holds the page scrolls", async () => {
    await scrollTo(sized(mounted.shell, WINDOW), 400);
    expect(mounted.shift()).toBe("-4rem");
  });

  it("hides when a pane that fills the page scrolls", async () => {
    await scrollTo(scroller(mounted.main, 700), 400);
    expect(mounted.shift()).toBe("-4rem");
  });

  it("is back on the next page, without a scroll", async () => {
    await scrollTo(scroller(mounted.main, 700), 400);
    await mounted.router.push("/today");
    await flushPromises();
    expect(mounted.shift()).toBe("0px");
  });

  it("stays hidden when only the query changes", async () => {
    await scrollTo(scroller(mounted.main, 700), 400);
    await mounted.router.push("/chat/sales?message=m1");
    await flushPromises();
    expect(mounted.shift()).toBe("-4rem");
  });

  it("ignores a small list inside the page", async () => {
    await scrollTo(scroller(mounted.main, 240), 400);
    expect(mounted.shift()).toBe("0px");
  });

  it("ignores a sheet over the page", async () => {
    await scrollTo(scroller(document.body, WINDOW), 400);
    expect(mounted.shift()).toBe("0px");
  });

  it("keeps the page's scroll direction across a small list's scroll", async () => {
    const pane = scroller(mounted.main, 700);
    await scrollTo(pane, 400);
    await scrollTo(scroller(mounted.main, 240), 100);
    await scrollTo(pane, 300);
    expect(mounted.shift()).toBe("0px");
  });
});
