import { afterEach, describe, expect, it, vi } from "vitest";
import { effectScope, nextTick } from "vue";
import { useOwnOfflineBanner, useShellOfflineBanner } from "./useOfflineBanner";

function goOnline(value: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(value);
  window.dispatchEvent(new Event(value ? "online" : "offline"));
}

describe("shell offline banner (office#353)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows while offline and hides when the network returns", async () => {
    const scope = effectScope();
    const visible = scope.run(() => useShellOfflineBanner())!;
    goOnline(false);
    await nextTick();
    expect(visible.value).toBe(true);
    goOnline(true);
    await nextTick();
    expect(visible.value).toBe(false);
    scope.stop();
  });

  it("stays hidden while a page shows its own banner, and returns after", async () => {
    const shell = effectScope();
    const visible = shell.run(() => useShellOfflineBanner())!;
    goOnline(false);
    const page = effectScope();
    page.run(() => useOwnOfflineBanner());
    await nextTick();
    expect(visible.value).toBe(false);
    page.stop();
    await nextTick();
    expect(visible.value).toBe(true);
    shell.stop();
  });
});
