import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  micDeviceConstraint,
  readMicDevice,
  writeMicDevice,
} from "./audioInput";

// The test environment's localStorage is a partial stub (no clear()).
const store = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
});

describe("saved microphone", () => {
  beforeEach(() => store.clear());

  it("is null until one is picked", () => {
    expect(readMicDevice()).toBeNull();
  });

  it("round-trips a pick and clears on null", () => {
    writeMicDevice("usb");
    expect(readMicDevice()).toBe("usb");
    writeMicDevice(null);
    expect(readMicDevice()).toBeNull();
  });

  it("moves the old lms listen key once", () => {
    localStorage.setItem("lms.listen.micDevice", "old");
    expect(readMicDevice()).toBe("old");
    expect(localStorage.getItem("lms.listen.micDevice")).toBeNull();
    expect(localStorage.getItem("voice.micDevice")).toBe("old");
  });
});

describe("micDeviceConstraint", () => {
  beforeEach(() => store.clear());

  it("uses the saved device when the caller names none", () => {
    writeMicDevice("usb");
    expect(micDeviceConstraint()).toEqual({ ideal: "usb" });
  });

  it("is the browser default for null, even with a saved device", () => {
    writeMicDevice("usb");
    expect(micDeviceConstraint(null)).toBeUndefined();
  });

  it("prefers the caller's device over the saved one", () => {
    writeMicDevice("usb");
    expect(micDeviceConstraint("headset")).toEqual({ ideal: "headset" });
  });

  it("is ideal, never exact, so an unplugged device falls back", () => {
    expect(micDeviceConstraint("gone")).not.toHaveProperty("exact");
  });

  it("is the default with nothing saved", () => {
    expect(micDeviceConstraint()).toBeUndefined();
  });
});
