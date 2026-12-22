import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  listAudioOutputs,
  outputSelectable,
  readSpeakerDevice,
  resolveOutputDeviceId,
  testSound,
  writeSpeakerDevice,
} from "./audioOutput";

const D = (id: string, label: string, kind = "audiooutput") =>
  ({ deviceId: id, label, kind }) as MediaDeviceInfo;

describe("audioOutput", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("lists the outputs once each, without the doubles of the default", () => {
    expect(
      listAudioOutputs([
        D("default", "Default - Monitor"),
        D("communications", "Comms"),
        D("usb", "USB Headset"),
        D("usb", "USB Headset"),
        D("", ""),
        D("mon", ""),
        D("mic", "Mic", "audioinput"),
      ])
    ).toEqual([
      { deviceId: "usb", label: "USB Headset" },
      { deviceId: "mon", label: "Speaker 2" },
    ]);
  });

  it.each([
    [
      "Chrome",
      "Mozilla/5.0 AppleWebKit/537.36 Chrome/143.0 Safari/537.36",
      true,
    ],
    ["Firefox", "Mozilla/5.0 Gecko/20100101 Firefox/145.0", true],
    [
      "Safari",
      "Mozilla/5.0 AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15",
      false,
    ],
    [
      "Chrome on iOS",
      "Mozilla/5.0 AppleWebKit/605.1.15 CriOS/143.0 Safari/604.1",
      false,
    ],
  ])("%s: the output can be chosen, %s", (_name, userAgent, can) => {
    vi.stubGlobal("navigator", { userAgent });
    Object.defineProperty(HTMLMediaElement.prototype, "setSinkId", {
      configurable: true,
      value: () => Promise.resolve(),
    });
    expect(outputSelectable()).toBe(can);
    delete (HTMLMediaElement.prototype as { setSinkId?: unknown }).setSinkId;
    expect(outputSelectable()).toBe(false);
  });

  it("falls back to the default when the stored device is gone", () => {
    const here = [{ deviceId: "usb", label: "USB Headset" }];
    expect(resolveOutputDeviceId(here, "usb")).toBe("usb");
    expect(resolveOutputDeviceId([], "usb")).toBeNull();
    expect(resolveOutputDeviceId(here, null)).toBeNull();
  });

  it("remembers the choice in this browser, and forgets it for the default", () => {
    writeSpeakerDevice("usb");
    expect(readSpeakerDevice()).toBe("usb");
    writeSpeakerDevice(null);
    expect(readSpeakerDevice()).toBeNull();
  });

  it("makes a test sound of one second", () => {
    const wav = testSound();
    expect(wav.type).toBe("audio/wav");
    expect(wav.size).toBe(44 + 16_000 * 2);
  });
});
