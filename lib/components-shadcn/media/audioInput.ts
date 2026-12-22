/**
 * Pure helpers for choosing and checking a microphone (ported from the
 * skeells trainer's mic check, for every host that lets a user speak).
 *
 * The agent hearing nothing is a silent failure: a voice session connects,
 * the mic track stays live, and the UI would happily read "Listening…"
 * forever while the browser captures the wrong device — or one whose OS
 * gain is at zero. These helpers turn the raw input level into something
 * the user can see, and decide when to tell them nothing is coming in.
 */

export type AudioInputDevice = {
  deviceId: string;
  label: string;
};

/** A raw input level (0-1) above which the user counts as talking. */
export const VOICE_LEVEL_THRESHOLD = 0.05;

/** Silence, in ms, after which the "we can't hear you" hint appears. */
export const NO_INPUT_WARNING_MS = 8_000;

/**
 * Windows exposes the default communications device a second time under
 * this fixed id; it always duplicates another entry in the list.
 */
const COMMUNICATIONS_DEVICE_ID = "communications";

export function listAudioInputs(
  devices: MediaDeviceInfo[],
  fallbackLabel = "Microphone"
): AudioInputDevice[] {
  return listDevices(devices, "audioinput", fallbackLabel);
}

/** The devices of one kind, each once; those the browser hides are left out. */
export function listDevices(
  devices: MediaDeviceInfo[],
  kind: MediaDeviceKind,
  fallbackLabel: string
): { deviceId: string; label: string }[] {
  const seen = new Set<string>();
  const found: { deviceId: string; label: string }[] = [];

  for (const device of devices) {
    if (device.kind !== kind) continue;
    if (!device.deviceId) continue;
    if (device.deviceId === COMMUNICATIONS_DEVICE_ID) continue;
    if (seen.has(device.deviceId)) continue;

    seen.add(device.deviceId);
    found.push({
      deviceId: device.deviceId,
      // Labels are empty until the user grants mic permission.
      label: device.label || `${fallbackLabel} ${found.length + 1}`,
    });
  }

  return found;
}

/** The stored device if it is still connected, else null (browser default). */
export function resolveInputDeviceId(
  devices: AudioInputDevice[],
  storedId: string | null
): string | null {
  if (!storedId) return null;
  return devices.some((device) => device.deviceId === storedId)
    ? storedId
    : null;
}

/**
 * A meter level for a raw input level: square-rooted, because raw amplitude
 * keeps ordinary speech pinned to the left of a linear meter — which reads
 * as "dead mic", the exact confusion this UI exists to remove.
 */
export function micLevelForMeter(level: number): number {
  if (!Number.isFinite(level) || level <= 0) return 0;
  return Math.sqrt(Math.min(1, level));
}

/**
 * Whether to warn that nothing is coming in: the test has been open for a
 * while and the level has never crossed the voice threshold.
 */
export function shouldWarnNoInput({
  startedAt,
  lastVoiceAt,
  now,
  warnAfterMs = NO_INPUT_WARNING_MS,
}: {
  startedAt: number | null;
  lastVoiceAt: number | null;
  now: number;
  warnAfterMs?: number;
}): boolean {
  if (startedAt === null) return false;
  const silentSince = lastVoiceAt ?? startedAt;
  return now - silentSince >= warnAfterMs;
}

/** The audio constraints a voice capture should ask for. */
export function audioInputConstraints(
  deviceId?: string
): MediaTrackConstraints {
  return {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
  };
}

/**
 * The microphone the user picked, one per app (per origin), shared by every
 * surface that opens the mic. Older lms builds stored it under their own key;
 * it is moved on first read.
 */
const MIC_KEY = "voice.micDevice";
const LEGACY_MIC_KEYS = ["lms.listen.micDevice"];

export function readMicDevice(): string | null {
  try {
    const id = localStorage.getItem(MIC_KEY);
    if (id) return id;
    for (const key of LEGACY_MIC_KEYS) {
      const legacy = localStorage.getItem(key);
      if (!legacy) continue;
      localStorage.setItem(MIC_KEY, legacy);
      localStorage.removeItem(key);
      return legacy;
    }
  } catch {
    // storage blocked: the browser default it is
  }
  return null;
}

export function writeMicDevice(id: string | null): void {
  try {
    if (id) localStorage.setItem(MIC_KEY, id);
    else localStorage.removeItem(MIC_KEY);
  } catch {
    // a per-device convenience
  }
}

/**
 * The deviceId constraint for a capture: undefined means "the saved choice",
 * null the browser default. Always `ideal`, so a device that has been
 * unplugged falls back to the default instead of failing the call.
 */
export function micDeviceConstraint(
  deviceId?: string | null
): ConstrainDOMString | undefined {
  const id = deviceId === undefined ? readMicDevice() : deviceId;
  return id ? { ideal: id } : undefined;
}
