import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";

import LevelMeter from "./LevelMeter.vue";

describe("LevelMeter", () => {
  it("shows the level as a percentage width and says it to screen readers", () => {
    const w = mount(LevelMeter, {
      props: { level: 0.5, label: "Voice level" },
    });
    const meter = w.find('[role="meter"]');
    expect(meter.attributes("aria-valuenow")).toBe("50");
    expect(meter.attributes("aria-label")).toBe("Voice level");
    expect(meter.attributes("aria-valuemin")).toBe("0");
    expect(meter.attributes("aria-valuemax")).toBe("100");
    expect(w.find('[role="meter"] > span').attributes("style")).toContain(
      "width: 50%"
    );
  });

  it("follows the caller's text color and width, so each app tints its own", () => {
    const w = mount(LevelMeter, {
      props: { level: 1, label: "L" },
      attrs: { class: "w-16 text-primary" },
    });
    expect(w.classes()).toContain("w-16");
    expect(w.classes()).toContain("text-primary");
  });
});
