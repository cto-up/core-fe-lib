// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { nextTick } from "vue";
import Toaster from "./Toaster.vue";
import { toastLifetime, useToast } from "./use-toast";

const { toast, toasts, dismiss } = useToast();
const titles = () => toasts.value.map((t) => t.title);

let wrapper: VueWrapper | undefined;
function show() {
  wrapper = mount(Toaster, {
    global: {
      plugins: [
        createI18n({
          legacy: false,
          locale: "en",
          messages: { en: { actions: { close: "Close" } } },
        }),
      ],
      stubs: { teleport: true, TransitionGroup: false },
    },
  });
  return wrapper;
}
const box = (title: string) =>
  wrapper!.findAll(".group").find((w) => w.text().includes(title))!;

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  for (const t of [...toasts.value]) dismiss(t.id);
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// office#1498.
describe("how long a notification stays", () => {
  const action = { label: "Open", onClick: () => {} };
  it.each([
    ["a short one", { title: "Saved" }, 5_000],
    ["80 ms a character", { title: "x".repeat(100) }, 8_000],
    [
      "never over 10 s",
      { title: "x".repeat(100), description: "x".repeat(100) },
      10_000,
    ],
    ["with a button", { title: "Added", action }, 10_000],
    ["an Undo", { title: "Deleted", action, undo: true }, 30_000],
    ["a deadline", { title: "Sent", undo: true, deadline: 12_000 }, 12_000],
    ["a neutral one that waits", { title: "url", stays: true }, null],
    ["a warning", { title: "No", variant: "warning" as const }, null],
    ["a fault", { title: "No", variant: "fault" as const, action }, null],
    ["destructive", { title: "No", variant: "destructive" as const }, null],
    ["default", { title: "Saved", variant: "default" as const }, 5_000],
  ])("%s", (_, options, ms) => expect(toastLifetime(options)).toBe(ms));

  it("leaves when its time is up, and not before", () => {
    toast({ title: "Saved" });
    vi.advanceTimersByTime(4_999);
    expect(titles()).toEqual(["Saved"]);
    vi.advanceTimersByTime(1);
    expect(titles()).toEqual([]);
  });
});

describe("the pile", () => {
  const fault = (title: string) => toast({ title, variant: "fault" });

  it("drops the oldest that closes by itself, never an Undo or an error", () => {
    toast({ title: "Deleted", undo: true });
    fault("Broken");
    toast({ title: "Saved" });
    toast({ title: "Copied" });
    expect(titles()).toEqual(["Deleted", "Broken", "Copied"]);
  });

  it("shows the newest three errors, and the older one once there is room", async () => {
    show();
    const ids = ["E1", "E2", "E3", "E4"].map(fault);
    await nextTick();
    expect(wrapper!.text()).not.toContain("E1");
    expect(wrapper!.text()).toContain("+1");
    dismiss(ids[3]);
    await nextTick();
    expect(wrapper!.text()).toContain("E1");
    expect(wrapper!.text()).not.toContain("+1");
  });

  it("shows a repeat once, anew", () => {
    fault("Broken");
    fault("Other");
    fault("Broken");
    expect(titles()).toEqual(["Other", "Broken"]);
    expect(toasts.value[1].shown).toBe(2);
  });

  it("starts the time again on a repeat", () => {
    toast({ title: "Saved" });
    vi.advanceTimersByTime(4_000);
    toast({ title: "Saved" });
    vi.advanceTimersByTime(4_000);
    expect(titles()).toEqual(["Saved"]);
    vi.advanceTimersByTime(1_000);
    expect(titles()).toEqual([]);
  });
});

describe("pausing", () => {
  it.each([
    ["pointer", "pointerenter", "pointerleave"],
    ["focus", "focusin", "focusout"],
  ])("stops the time under the %s, then goes on", async (_, on, off) => {
    show();
    toast({ title: "Saved" });
    await nextTick();
    vi.advanceTimersByTime(3_000);
    await box("Saved").trigger(on);
    vi.advanceTimersByTime(60_000);
    expect(titles()).toEqual(["Saved"]);
    await box("Saved").trigger(off);
    vi.advanceTimersByTime(1_999);
    expect(titles()).toEqual(["Saved"]);
    vi.advanceTimersByTime(1);
    expect(titles()).toEqual([]);
  });

  it("stops while the tab is hidden", () => {
    show();
    toast({ title: "Saved" });
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(60_000);
    expect(titles()).toEqual(["Saved"]);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    vi.advanceTimersByTime(5_000);
    expect(titles()).toEqual([]);
  });

  it("never stops a deadline", async () => {
    show();
    toast({ title: "Sent", undo: true, deadline: 10_000 });
    await nextTick();
    expect(wrapper!.find(".toast-countdown").exists()).toBe(true);
    await box("Sent").trigger("pointerenter");
    vi.advanceTimersByTime(10_000);
    expect(titles()).toEqual([]);
  });

  it("goes on when the toast under the pointer is closed", async () => {
    show();
    toast({ title: "Broken", variant: "fault" });
    toast({ title: "Saved" });
    await nextTick();
    await box("Broken").trigger("pointerenter");
    await box("Broken").find('button[aria-label="Close"]').trigger("click");
    vi.advanceTimersByTime(5_000);
    expect(titles()).toEqual([]);
  });
});

describe("read aloud", () => {
  it("says an error at once and the rest politely", async () => {
    show();
    toast({ title: "Saved" });
    toast({ title: "Broken", variant: "fault" });
    await nextTick();
    expect(box("Broken").attributes("role")).toBe("alert");
    expect(box("Saved").attributes("role")).toBeUndefined();
    expect(box("Saved").element.closest('[aria-live="polite"]')).toBeTruthy();
  });
});
