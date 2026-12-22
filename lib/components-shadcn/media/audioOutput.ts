/**
 * Pure helpers for choosing where a call's voices play, the sibling of
 * audioInput.ts (office#1061).
 */
import { listDevices } from "./audioInput";

export type AudioOutputDevice = { deviceId: string; label: string };

type SinkElement = HTMLMediaElement & {
  setSinkId?(deviceId: string): Promise<void>;
};

/** Safari, and every browser on iOS. */
const WEBKIT = /^(?!.*(chrome|chromium|android)).*safari/i;

/** Whether this browser lets a page choose the output. Safari has the call,
 * but slows a live voice down after it, so livekit-client refuses it there. */
export const outputSelectable = (): boolean =>
  typeof HTMLMediaElement !== "undefined" &&
  "setSinkId" in HTMLMediaElement.prototype &&
  !WEBKIT.test(navigator.userAgent);

/** Chrome lists the default output a second time under this id; the select
 * has its own Default. */
const DEFAULT_DEVICE_ID = "default";

export const listAudioOutputs = (
  devices: MediaDeviceInfo[],
  fallbackLabel = "Speaker"
): AudioOutputDevice[] =>
  listDevices(
    devices.filter((d) => d.deviceId !== DEFAULT_DEVICE_ID),
    "audiooutput",
    fallbackLabel
  );

/** The stored output if it is still connected, else null (the default). */
export const resolveOutputDeviceId = (
  devices: AudioOutputDevice[],
  storedId: string | null
): string | null =>
  devices.some((d) => d.deviceId === storedId) ? storedId : null;

/** The output the user picked, in this browser only. */
const SPEAKER_KEY = "voice.speakerDevice";

export function readSpeakerDevice(): string | null {
  try {
    return localStorage.getItem(SPEAKER_KEY);
  } catch {
    return null;
  }
}

export function writeSpeakerDevice(id: string | null): void {
  try {
    if (id) localStorage.setItem(SPEAKER_KEY, id);
    else localStorage.removeItem(SPEAKER_KEY);
  } catch {
    // a per-device convenience
  }
}

const RATE = 16_000;
const NOTES_HZ = [523.25, 659.25];
const NOTE_S = 0.5;

/** Two soft notes, one second in all, as a WAV file. */
export function testSound(): Blob {
  const perNote = RATE * NOTE_S;
  const samples = new Int16Array(perNote * NOTES_HZ.length);
  NOTES_HZ.forEach((hz, n) => {
    for (let i = 0; i < perNote; i++) {
      const envelope = Math.sin((Math.PI * i) / perNote);
      samples[n * perNote + i] =
        Math.sin((2 * Math.PI * hz * i) / RATE) * envelope * 0.35 * 0x7fff;
    }
  });
  const head = new DataView(new ArrayBuffer(44));
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => head.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  head.setUint32(4, 36 + samples.byteLength, true);
  text(8, "WAVEfmt ");
  head.setUint32(16, 16, true);
  head.setUint16(20, 1, true); // PCM
  head.setUint16(22, 1, true); // mono
  head.setUint32(24, RATE, true);
  head.setUint32(28, RATE * 2, true);
  head.setUint16(32, 2, true);
  head.setUint16(34, 16, true);
  text(36, "data");
  head.setUint32(40, samples.byteLength, true);
  return new Blob([head, samples], { type: "audio/wav" });
}

/** Plays the test sound on `deviceId` (null: the default), until its end. */
export async function playTestSound(deviceId: string | null): Promise<void> {
  const url = URL.createObjectURL(testSound());
  const el: SinkElement = new Audio(url);
  try {
    if (deviceId) await el.setSinkId?.(deviceId);
    const ended = new Promise<void>((resolve, reject) => {
      el.addEventListener("ended", () => resolve(), { once: true });
      el.addEventListener("error", () => reject(el.error), { once: true });
    });
    await Promise.all([el.play(), ended]);
  } finally {
    URL.revokeObjectURL(url);
  }
}
