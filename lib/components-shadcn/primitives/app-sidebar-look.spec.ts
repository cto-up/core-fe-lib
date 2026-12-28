// @vitest-environment happy-dom
import { h } from "vue";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import AppSidebar from "./AppSidebar.vue";

const mountSidebar = (look?: "plain" | "tab") =>
  mount(AppSidebar, {
    props: { visible: true, sidebarWidth: 252, sidebarExpanded: true, look },
    slots: { default: () => h("p", "entries"), art: () => h("svg") },
  });

describe("AppSidebar look", () => {
  it("is off unless the product asks: today's ground, border and no drawing", () => {
    for (const look of [undefined, "plain"] as const) {
      const w = mountSidebar(look);
      expect(w.get("aside").classes()).toEqual(
        expect.arrayContaining(["bg-background", "border-r"])
      );
      expect(w.find(".sidebar-tab").exists()).toBe(false);
      expect(w.find('[data-test="sidebar-art"]').exists()).toBe(false);
    }
  });

  it("tab: its own ground without a line to the page, and a drawing nobody hears", () => {
    const w = mountSidebar("tab");
    expect(w.get("aside").classes()).toContain("bg-sidebar-background");
    expect(w.get("aside").classes()).not.toContain("border-r");
    expect(w.find(".sidebar-tab").exists()).toBe(true);
    const art = w.get('[data-test="sidebar-art"]');
    expect(art.attributes("aria-hidden")).toBe("true");
  });
});
