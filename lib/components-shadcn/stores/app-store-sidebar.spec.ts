// @vitest-environment happy-dom
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SIDEBAR_MAX, SIDEBAR_MIN, useAppStore } from "./app-store";

describe("app store: the sidebar as the person left it", () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
    vi.stubGlobal("innerWidth", 1440);
    setActivePinia(createPinia());
  });

  it("opens the first time, and stays hidden after a reload once hidden", () => {
    const app = useAppStore();
    expect(app.sidebarExpand).toBe(true);
    app.toggleSidebar();
    expect(app.sidebarExpand).toBe(false);

    setActivePinia(createPinia()); // a reload
    expect(useAppStore().sidebarExpand).toBe(false);
    useAppStore().toggleSidebar();
    setActivePinia(createPinia());
    expect(useAppStore().sidebarExpand).toBe(true);
  });

  it("forgets a toggle the person did not ask for", () => {
    useAppStore().toggleSidebar({ remember: false });
    setActivePinia(createPinia());
    expect(useAppStore().sidebarExpand).toBe(true);
  });
});

describe("app store: the sidebar width the person dragged to", () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    vi.stubGlobal("innerWidth", 1440);
    setActivePinia(createPinia());
  });

  it("keeps the width within bounds and after a reload", () => {
    const app = useAppStore();
    app.initWrapper();
    expect(app.wrapperLeftOffset).toBe(252);

    app.setSidebarWidth(330.4);
    expect(app.wrapperLeftOffset).toBe(330);
    expect(app.navWidth).toBe("calc(100% - 330px)");

    setActivePinia(createPinia()); // a reload
    const reloaded = useAppStore();
    reloaded.initWrapper();
    expect(reloaded.wrapperLeftOffset).toBe(330);

    reloaded.setSidebarWidth(9999);
    expect(reloaded.sidebarWidth).toBe(SIDEBAR_MAX);
    reloaded.setSidebarWidth(10);
    expect(reloaded.sidebarWidth).toBe(SIDEBAR_MIN);
  });

  it("goes back to the default width, and stays at 0 while hidden", () => {
    const app = useAppStore();
    app.setSidebarWidth(360);
    app.setSidebarWidth(null);
    expect(app.wrapperLeftOffset).toBe(252);
    expect(store.has("app.sidebarWidth")).toBe(false);

    app.setSidebarWidth(360);
    app.toggleSidebar();
    expect(app.wrapperLeftOffset).toBe(0);
    app.toggleSidebar();
    expect(app.wrapperLeftOffset).toBe(360);
  });
});
