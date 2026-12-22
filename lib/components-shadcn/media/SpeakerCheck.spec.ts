import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import enUS from "../i18n/en-US";
import SpeakerCheck from "./SpeakerCheck.vue";

const D = (deviceId: string, label: string) =>
  ({ deviceId, label, kind: "audiooutput" }) as MediaDeviceInfo;

let connected: MediaDeviceInfo[];
let changed: (() => void) | undefined;
let played: string[];

class FakeAudio extends EventTarget {
  sink = "";
  error = null;
  async setSinkId(id: string) {
    if (id === "broken") throw new Error("AbortError");
    this.sink = id;
  }
  async play() {
    played.push(this.sink);
    queueMicrotask(() => this.dispatchEvent(new Event("ended")));
  }
}

const render = async (modelValue: string | null = null) => {
  const w = mount(SpeakerCheck, {
    props: { modelValue },
    global: {
      plugins: [
        createI18n({
          legacy: false,
          locale: "en-US",
          messages: { "en-US": enUS },
        }),
      ],
    },
  });
  await flushPromises();
  return w;
};
const select = (w: Awaited<ReturnType<typeof render>>) =>
  w.get<HTMLSelectElement>('[data-test="speaker-check-device"]');

describe("SpeakerCheck", () => {
  beforeEach(() => {
    connected = [D("mon", "Monitor"), D("usb", "USB Headset")];
    played = [];
    vi.stubGlobal("navigator", {
      mediaDevices: {
        enumerateDevices: async () => connected,
        addEventListener: (_: string, fn: () => void) => (changed = fn),
        removeEventListener: vi.fn(),
      },
    });
    vi.stubGlobal("Audio", FakeAudio);
    URL.createObjectURL = () => "blob:test";
    URL.revokeObjectURL = () => {};
    Object.defineProperty(HTMLMediaElement.prototype, "setSinkId", {
      configurable: true,
      value: () => Promise.resolve(),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    delete (HTMLMediaElement.prototype as { setSinkId?: unknown }).setSinkId;
    delete (URL as { createObjectURL?: unknown }).createObjectURL;
    delete (URL as { revokeObjectURL?: unknown }).revokeObjectURL;
  });

  it("offers the outputs and emits the pick, null for the default", async () => {
    const w = await render();
    expect(select(w).text()).toBe("Default speakerMonitorUSB Headset");
    await select(w).setValue("usb");
    await select(w).setValue("");
    expect(w.emitted("update:modelValue")).toEqual([["usb"], [null]]);
    w.unmount();
  });

  it("plays the test on the chosen device", async () => {
    const w = await render("usb");
    await w.get('[data-test="speaker-check-test"]').trigger("click");
    await flushPromises();
    expect(played).toEqual(["usb"]);
    expect(w.find('[data-test="speaker-check-error"]').exists()).toBe(false);
    w.unmount();
  });

  it("says when the device refuses to play", async () => {
    connected = [D("broken", "Broken")];
    const w = await render("broken");
    await w.get('[data-test="speaker-check-test"]').trigger("click");
    await flushPromises();
    expect(w.get('[data-test="speaker-check-error"]').text()).toBe(
      "Could not play on this speaker"
    );
    w.unmount();
  });

  it("reads Default once the chosen device is unplugged", async () => {
    const w = await render("usb");
    expect(select(w).element.value).toBe("usb");
    connected = [D("mon", "Monitor")];
    changed!();
    await flushPromises();
    expect(select(w).element.value).toBe("");
    w.unmount();
  });

  it("leaves quietly when the browser's permission has no events", async () => {
    Object.assign(navigator, {
      permissions: { query: async () => ({ state: "denied" }) },
    });
    const w = await render();
    expect(() => w.unmount()).not.toThrow();
  });

  it("shows one line, and no list, in a browser that cannot choose", async () => {
    delete (HTMLMediaElement.prototype as { setSinkId?: unknown }).setSinkId;
    const w = await render();
    expect(w.text()).toBe(
      "This browser plays sound on the output chosen in your device's settings."
    );
    expect(w.find("select").exists()).toBe(false);
    w.unmount();
  });
});
