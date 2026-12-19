import { ref, type Ref } from "vue";

// The voice-relevant band, so the pre-call meter and the in-call meters read
// the same for the same voice.
const MIN_VOICE_FREQUENCY = 100;
const MAX_VOICE_FREQUENCY = 8_000;
/** Meters are read together, at most this often. */
export const LEVEL_READ_MS = 50;

export interface LevelMeter {
  /** The level now, 0 (silence) to 1. */
  level: Ref<number>;
  /** The meter has read some sound at least once: a flat line from a meter
   * that never has may be the browser's audio, not the voice. */
  heard(): boolean;
  close(): void;
}

interface Reader {
  analyser: AnalyserNode;
  buffer: Uint8Array<ArrayBuffer>;
  level: Ref<number>;
  heard: boolean;
}

// One AudioContext for every open meter and borrower, closed with the last
// one: Safari caps how many a page may open.
let ctx: AudioContext | null = null;
let users = 0;
const readers = new Set<Reader>();
let frame = 0;
let lastRead = -Infinity;

export interface SharedAudio {
  context: AudioContext;
  release(): void;
}

/** The meters' AudioContext, for anything else that reads a call's sound. It
 * stays open until each borrower has released it. */
export function borrowAudioContext(): SharedAudio {
  ctx ??= new AudioContext();
  users++;
  resumeLevelMeters();
  let released = false;
  return {
    context: ctx,
    release() {
      if (released) return;
      released = true;
      if (--users) return;
      void ctx?.close().catch(() => undefined);
      ctx = null;
    },
  };
}

/** A context made before the page's first click starts suspended: call this
 * from a click so the meters read again. */
export function resumeLevelMeters(): void {
  if (ctx?.state === "suspended") void ctx.resume().catch(() => undefined);
}

function read(r: Reader) {
  r.analyser.getByteFrequencyData(r.buffer);
  const hzPerBin = r.analyser.context.sampleRate / 2 / r.buffer.length;
  const minBin = Math.floor(MIN_VOICE_FREQUENCY / hzPerBin);
  const maxBin = Math.min(
    Math.ceil(MAX_VOICE_FREQUENCY / hzPerBin),
    r.buffer.length
  );
  if (maxBin <= minBin) {
    r.level.value = 0;
    return;
  }
  let total = 0;
  for (let i = minBin; i < maxBin; i++) total += r.buffer[i] / 255;
  r.level.value = total / (maxBin - minBin);
  if (r.level.value > 0) r.heard = true;
}

function loop(t: number) {
  if (!readers.size) {
    frame = 0;
    return;
  }
  if (t - lastRead >= LEVEL_READ_MS) {
    lastRead = t;
    readers.forEach(read);
  }
  frame = requestAnimationFrame(loop);
}

/** Measures `stream` (a microphone, or a voice received in a call) without
 * playing it: the analyser goes nowhere. */
export function openLevelMeter(stream: MediaStream): LevelMeter {
  const level = ref(0);
  const { context: c, release } = borrowAudioContext();
  const source = c.createMediaStreamSource(stream);
  const analyser = c.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser);
  const r: Reader = {
    analyser,
    buffer: new Uint8Array(analyser.frequencyBinCount),
    level,
    heard: false,
  };
  readers.add(r);
  if (!frame) frame = requestAnimationFrame(loop);
  let closed = false;
  return {
    level,
    heard: () => r.heard,
    close() {
      if (closed) return;
      closed = true;
      readers.delete(r);
      source.disconnect();
      level.value = 0;
      release();
      if (readers.size) return;
      cancelAnimationFrame(frame);
      frame = 0;
      lastRead = -Infinity;
    },
  };
}
