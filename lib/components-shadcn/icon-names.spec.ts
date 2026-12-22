import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { Circle } from "lucide-vue-next";
import Icon from "./Icon.vue";
import { iconNames, resolveIcon } from "./icon-names";

// office#1060: names resolve through a catalogue, not all of lucide.
describe("resolveIcon", () => {
  afterEach(() => vi.restoreAllMocks());

  it("reads a name in either spelling", () => {
    expect(resolveIcon("calendar-days")).toBeDefined();
    expect(resolveIcon("CalendarDays")).toBe(resolveIcon("calendar-days"));
  });

  it("answers undefined for a name outside the catalogue, and says so once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(resolveIcon("ferris-wheel")).toBeUndefined();
    expect(resolveIcon("ferris-wheel")).toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain("FerrisWheel");
  });

  it("offers in the picker only names that render", () => {
    expect(iconNames).toContain("calendar-days");
    expect(iconNames.length).toBeLessThan(500);
    expect(iconNames.filter((n) => !resolveIcon(n))).toEqual([]);
  });
});

describe("Icon", () => {
  it("draws a circle for a name it does not know", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const w = mount(Icon, { props: { name: "no-such-icon" } });
    expect(w.findComponent(Circle).exists()).toBe(true);
    vi.restoreAllMocks();
  });
});
