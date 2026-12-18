import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";

const devices = vi.hoisted(() => ({
  enumerate: vi.fn(),
  getUserMedia: vi.fn(),
}));

vi.stubGlobal("navigator", {
  mediaDevices: {
    enumerateDevices: devices.enumerate,
    getUserMedia: devices.getUserMedia,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  },
});

import MicCheck from "./MicCheck.vue";
import { LEVEL_READ_MS } from "./trackLevel";
import { createI18n } from "vue-i18n";
import enUS from "../i18n/en-US";

const i18nEn = createI18n({
  legacy: false,
  locale: "en-US",
  messages: { "en-US": enUS },
});
import {
  listAudioInputs,
  micLevelForMeter,
  resolveInputDeviceId,
  shouldWarnNoInput,
} from "./audioInput";

const D = (id: string, label: string, kind = "audioinput") =>
  ({ deviceId: id, label, kind }) as MediaDeviceInfo;

// The level meters share one audio context per page: a check left mounted
// would keep the last test's context open.
const mounted: { unmount(): void }[] = [];
function mountCheck() {
  const w = mount(MicCheck, {
    props: { modelValue: null },
    global: { plugins: [i18nEn] },
  });
  mounted.push(w);
  return w;
}

describe("MicCheck", () => {
  beforeEach(() => {
    devices.enumerate.mockResolvedValue([
      D("default", "Default"),
      D("communications", "Comms"),
      D("a1", "AirPods"),
      D("a2", "Studio mic"),
      D("v1", "Camera", "videoinput"),
    ]);
  });
  afterEach(() => {
    mounted.splice(0).forEach((w) => w.unmount());
    vi.useRealTimers();
  });

  it("lists the audio inputs, without the Windows comms duplicate", async () => {
    const w = mountCheck();
    const options = () => w.findAll('[data-test="mic-check-device"] option');
    await vi.waitFor(() => expect(options()).toHaveLength(4)); // default + 3 real inputs
    expect(w.text()).toContain("AirPods");
    expect(w.text()).toContain("Studio mic");
  });

  it("a picked device is emitted, and a vanished stored one falls back to the default", async () => {
    const w = mountCheck();
    await vi.waitFor(() =>
      expect(w.findAll('[data-test="mic-check-device"] option')).toHaveLength(4)
    );
    await w.find('[data-test="mic-check-device"]').setValue("a1");
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual(["a1"]);
    expect(resolveInputDeviceId([], "a1")).toBeNull();
    expect(resolveInputDeviceId([{ deviceId: "a1", label: "" }], "a1")).toBe(
      "a1"
    );
  });

  it("the test opens the chosen microphone and meters its voice band", async () => {
    const analyser = {
      fftSize: 1024,
      frequencyBinCount: 512,
      context: { sampleRate: 48_000 },
      getByteFrequencyData: (buf: Uint8Array) => {
        // Everything at full amplitude: the meter should read high.
        buf.fill(255);
      },
    };
    const ctx = {
      createAnalyser: () => analyser,
      createMediaStreamSource: () => ({
        connect: () => undefined,
        disconnect: () => undefined,
      }),
      close: async () => undefined,
    };
    // A constructible mock: `new AudioContext()` must return the context.
    const AudioContext = vi.fn(function () {
      return ctx;
    });
    vi.stubGlobal("AudioContext", AudioContext);
    const raf = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    const stream = { getTracks: () => [{ stop: vi.fn() }] };
    devices.getUserMedia.mockResolvedValue(stream);

    const w = mountCheck();
    await w.find('[data-test="mic-check-test"]').trigger("click");
    await vi.waitFor(() => {
      expect(devices.getUserMedia).toHaveBeenCalledWith({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    });
    expect(AudioContext).toHaveBeenCalled();
    await vi.waitFor(() => {
      expect(w.find('[data-test="mic-check-error"]').exists()).toBe(false);
    });
  });

  it("while testing, a voice draws the wave and says it is heard", async () => {
    const loud = { value: false };
    vi.stubGlobal(
      "AudioContext",
      vi.fn(function () {
        return {
          createAnalyser: () => ({
            fftSize: 1024,
            frequencyBinCount: 512,
            context: { sampleRate: 48_000 },
            getByteFrequencyData: (buf: Uint8Array) =>
              buf.fill(loud.value ? 255 : 0),
          }),
          createMediaStreamSource: () => ({
            connect: () => undefined,
            disconnect: () => undefined,
          }),
          close: async () => undefined,
        };
      })
    );
    // One frame per test step: the level is read when a frame runs.
    let next: FrameRequestCallback | null = null;
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((cb: FrameRequestCallback) => ((next = cb), 1))
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    devices.getUserMedia.mockResolvedValue({
      getTracks: () => [{ stop: vi.fn() }],
    });

    const w = mountCheck();
    expect(w.find('[data-test="mic-check-level"]').exists()).toBe(false);
    await w.find('[data-test="mic-check-test"]').trigger("click");
    await vi.waitFor(() => expect(next).not.toBeNull());
    next!(0);
    const status = () => w.get('[data-test="mic-check-status"]').text();
    await vi.waitFor(() => expect(status()).toBe("Speak to test…"));
    expect(w.find('[data-test="mic-check-level"]').exists()).toBe(true);

    loud.value = true;
    next!(LEVEL_READ_MS);
    await vi.waitFor(() => expect(status()).toBe("We hear you"));
    await vi.waitFor(() =>
      expect(
        Number(
          w.get('[data-test="mic-check-level"]').attributes("aria-valuenow")
        )
      ).toBeGreaterThan(50)
    );
  });

  it("disabling stops the test, so the host opens the only mic stream", async () => {
    vi.stubGlobal(
      "AudioContext",
      vi.fn(function () {
        return {
          createAnalyser: () => ({
            fftSize: 1024,
            frequencyBinCount: 512,
            context: { sampleRate: 48_000 },
            getByteFrequencyData: () => undefined,
          }),
          createMediaStreamSource: () => ({
            connect: () => undefined,
            disconnect: () => undefined,
          }),
          close: async () => undefined,
        };
      })
    );
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    const stop = vi.fn();
    devices.getUserMedia.mockResolvedValue({ getTracks: () => [{ stop }] });

    const w = mountCheck();
    await w.find('[data-test="mic-check-test"]').trigger("click");
    await vi.waitFor(() => expect(devices.getUserMedia).toHaveBeenCalled());
    await w.setProps({ disabled: true });
    await vi.waitFor(() => expect(stop).toHaveBeenCalled());
  });

  it("unmounting during the test closes the microphone", async () => {
    const close = vi.fn(async () => undefined);
    vi.stubGlobal(
      "AudioContext",
      vi.fn(function () {
        return {
          createAnalyser: () => ({
            fftSize: 1024,
            frequencyBinCount: 512,
            context: { sampleRate: 48_000 },
            getByteFrequencyData: () => undefined,
          }),
          createMediaStreamSource: () => ({
            connect: () => undefined,
            disconnect: () => undefined,
          }),
          close,
        };
      })
    );
    const frame = vi.fn();
    vi.stubGlobal("requestAnimationFrame", frame);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const stop = vi.fn();
    devices.getUserMedia.mockResolvedValue({ getTracks: () => [{ stop }] });

    const w = mountCheck();
    await w.find('[data-test="mic-check-test"]').trigger("click");
    await vi.waitFor(() => expect(frame).toHaveBeenCalled());
    w.unmount();
    expect(stop).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
  });

  it("a microphone that opens after the unmount is closed at once", async () => {
    let open!: (s: unknown) => void;
    devices.getUserMedia.mockReset();
    devices.getUserMedia.mockReturnValue(new Promise((r) => (open = r)));
    const stop = vi.fn();

    const w = mountCheck();
    await w.find('[data-test="mic-check-test"]').trigger("click");
    await vi.waitFor(() => expect(devices.getUserMedia).toHaveBeenCalled());
    w.unmount();
    open({ getTracks: () => [{ stop }] });
    await vi.waitFor(() => expect(stop).toHaveBeenCalledOnce());
  });

  it("autoTest opens the microphone on mount, without a click", async () => {
    devices.getUserMedia.mockReset();
    devices.getUserMedia.mockRejectedValue(new Error("no device here"));
    mount(MicCheck, {
      props: { modelValue: null, autoTest: true },
      global: { plugins: [i18nEn] },
    });
    await vi.waitFor(() => expect(devices.getUserMedia).toHaveBeenCalled());
  });

  it("a microphone that cannot open says so", async () => {
    devices.getUserMedia.mockRejectedValue(
      new Error("Requested device not found")
    );
    const w = mountCheck();
    await w.find('[data-test="mic-check-test"]').trigger("click");
    await vi.waitFor(() => {
      expect(w.find('[data-test="mic-check-error"]').exists()).toBe(true);
    });
  });

  it("meter scaling and the no-input clock match the skeells helpers", () => {
    expect(micLevelForMeter(0.25)).toBeCloseTo(0.5);
    expect(micLevelForMeter(-1)).toBe(0);
    expect(
      shouldWarnNoInput({ startedAt: 0, lastVoiceAt: null, now: 8_000 })
    ).toBe(true);
    expect(
      shouldWarnNoInput({ startedAt: 0, lastVoiceAt: 7_000, now: 8_000 })
    ).toBe(false);
    expect(listAudioInputs([D("", "")])).toHaveLength(0);
  });
});
