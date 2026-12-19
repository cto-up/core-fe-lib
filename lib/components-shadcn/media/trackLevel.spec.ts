import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LEVEL_READ_MS,
  borrowAudioContext,
  openLevelMeter,
} from "./trackLevel";

describe("openLevelMeter", () => {
  let loud: boolean;
  let next: FrameRequestCallback | null;
  let close: ReturnType<typeof vi.fn>;
  let AudioContext: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    loud = false;
    next = null;
    close = vi.fn(async () => undefined);
    AudioContext = vi.fn(function () {
      return {
        state: "running",
        createAnalyser: () => ({
          fftSize: 1024,
          frequencyBinCount: 512,
          context: { sampleRate: 48_000 },
          getByteFrequencyData: (buf: Uint8Array) => buf.fill(loud ? 255 : 0),
        }),
        createMediaStreamSource: () => ({
          connect: () => undefined,
          disconnect: () => undefined,
        }),
        close,
      };
    });
    vi.stubGlobal("AudioContext", AudioContext);
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((cb: FrameRequestCallback) => ((next = cb), 1))
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  const stream = () => ({}) as MediaStream;

  it("opens one audio context for every meter and closes it with the last one", () => {
    const a = openLevelMeter(stream());
    const b = openLevelMeter(stream());
    const c = openLevelMeter(stream());
    expect(AudioContext).toHaveBeenCalledTimes(1);
    a.close();
    b.close();
    expect(close).not.toHaveBeenCalled();
    c.close();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("lends the meters' context, open until the borrower releases it too", () => {
    const meter = openLevelMeter(stream());
    const lent = borrowAudioContext();
    expect(AudioContext).toHaveBeenCalledTimes(1);
    meter.close();
    expect(close).not.toHaveBeenCalled();
    lent.release();
    lent.release();
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("reads every meter at most once per LEVEL_READ_MS, and says once it has heard sound", () => {
    const a = openLevelMeter(stream());
    const b = openLevelMeter(stream());
    next!(0);
    expect(a.level.value).toBe(0);
    expect(a.heard()).toBe(false);
    loud = true;
    next!(LEVEL_READ_MS - 1);
    expect(a.level.value).toBe(0);
    next!(LEVEL_READ_MS);
    expect(a.level.value).toBe(1);
    expect(b.level.value).toBe(1);
    loud = false;
    next!(2 * LEVEL_READ_MS);
    expect(a.level.value).toBe(0);
    expect(a.heard()).toBe(true);
    a.close();
    b.close();
  });
});
