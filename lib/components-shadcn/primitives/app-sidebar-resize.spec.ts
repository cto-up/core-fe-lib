// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import AppSidebar from "./AppSidebar.vue";

const mountSidebar = (props: Record<string, unknown> = {}) =>
  mount(AppSidebar, {
    props: {
      visible: true,
      sidebarWidth: 252,
      sidebarExpanded: true,
      resizeLabel: "Resize the sidebar",
      ...props,
    },
    attachTo: document.body,
  });

describe("AppSidebar: the person resizes it from its edge", () => {
  it("drags to a width, then says the drag is over", async () => {
    const w = mountSidebar();
    const handle = w.get('[data-test="sidebar-resize"]');
    await handle.trigger("pointerdown", { button: 0, clientX: 252 });
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 300 }));
    window.dispatchEvent(new PointerEvent("pointerup"));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 400 }));

    expect(w.emitted("resize")).toEqual([[300]]);
    expect(w.emitted("update:resizing")).toEqual([[true], [false]]);
    w.unmount();
  });

  it("steps with the arrow keys and resets on a double-click", async () => {
    const w = mountSidebar();
    const handle = w.get('[data-test="sidebar-resize"]');
    await handle.trigger("keydown", { key: "ArrowRight" });
    await handle.trigger("keydown", { key: "ArrowLeft" });
    await handle.trigger("dblclick");
    expect(w.emitted("resize")).toEqual([[268], [236], [null]]);
    w.unmount();
  });

  it("has no handle without a label, or while hidden", () => {
    expect(
      mountSidebar({ resizeLabel: undefined })
        .find('[data-test="sidebar-resize"]')
        .exists()
    ).toBe(false);
    expect(
      mountSidebar({ sidebarExpanded: false })
        .find('[data-test="sidebar-resize"]')
        .exists()
    ).toBe(false);
  });
});
