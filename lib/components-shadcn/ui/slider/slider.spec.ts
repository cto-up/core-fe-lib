import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick } from "vue";
import Slider from "./Slider.vue";

let w: VueWrapper;
afterEach(() => w?.unmount());

const slider = (modelValue: number | null, more = {}) => {
  w = mount(Slider, {
    props: { modelValue, min: 1, max: 5, label: "How formal?", ...more },
    attachTo: document.body,
  });
  return w.get('[role="slider"]');
};
const emitted = () => w.emitted("update:modelValue")?.map(([v]) => v);

describe("Slider", () => {
  it("says its name, its bounds and its value", async () => {
    const handle = slider(3, { valueText: "3 of 5" });
    await nextTick();
    expect(handle.attributes()).toMatchObject({
      "aria-label": "How formal?",
      "aria-valuemin": "1",
      "aria-valuemax": "5",
      "aria-valuenow": "3",
      "aria-valuetext": "3 of 5",
    });
    expect(handle.classes()).toEqual(expect.arrayContaining(["h-6", "w-6"]));
  });

  it("moves by its step with the arrow keys, and stops at its bounds", async () => {
    await slider(3, { step: 0.5 }).trigger("keydown", { key: "ArrowRight" });
    expect(emitted()).toEqual([3.5]);
    w.unmount();
    await slider(5).trigger("keydown", { key: "ArrowRight" });
    expect(emitted()).toBeUndefined();
  });

  it("has no value until it is moved, the lowest one included", async () => {
    const handle = slider(null);
    expect(emitted()).toBeUndefined();
    await handle.trigger("keydown", { key: "Home" });
    expect(emitted()).toEqual([1]);
    w.unmount();
    await slider(null).trigger("keydown", { key: "ArrowRight" });
    expect(emitted()).toEqual([2]);
  });

  it("does nothing once disabled", async () => {
    const handle = slider(null, { disabled: true });
    await handle.trigger("keydown", { key: "ArrowRight" });
    await handle.trigger("keydown", { key: "Home" });
    expect(emitted()).toBeUndefined();
  });
});
