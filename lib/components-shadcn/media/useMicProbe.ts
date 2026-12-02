import { onScopeDispose, ref, watch, type Ref } from "vue";

import { audioInputConstraints } from "./audioInput";

// The voice-relevant band, matching what a call measures, so the pre-call
// meter and the in-call meter read the same for the same voice.
const MIN_VOICE_FREQUENCY = 100;
const MAX_VOICE_FREQUENCY = 8_000;

/**
 * Opens the given microphone while `active` is true and exposes its live
 * input level, so the user can check the device actually picks them up
 * before speaking through it. `error` says why it could not be opened.
 * The stream is closed as soon as the watch turns inactive or the component
 * goes — a probe left open would fight the real call for the device, and keep
 * the microphone on after it.
 */
export function useMicProbe(
  deviceId: Ref<string | null>,
  active: Ref<boolean>
) {
  const level = ref(0);
  const error = ref<Error | null>(null);
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let analyser: AnalyserNode | null = null;
  let buffer: Uint8Array | null = null;
  let frame = 0;
  // A microphone can take seconds to open (the permission prompt): one that
  // opens after its probe was stopped is closed at once.
  let turn = 0;

  const readLevel = () => {
    if (!analyser || !buffer) return;
    analyser.getByteFrequencyData(buffer as Uint8Array<ArrayBuffer>);
    const hzPerBin = analyser.context.sampleRate / 2 / buffer.length;
    const minBin = Math.floor(MIN_VOICE_FREQUENCY / hzPerBin);
    const maxBin = Math.min(
      Math.ceil(MAX_VOICE_FREQUENCY / hzPerBin),
      buffer.length
    );
    if (maxBin <= minBin) {
      level.value = 0;
      return;
    }
    let total = 0;
    for (let i = minBin; i < maxBin; i++) total += buffer[i] / 255;
    level.value = total / (maxBin - minBin);
  };

  const stop = () => {
    turn++;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    void ctx?.close().catch(() => undefined);
    ctx = null;
    analyser = null;
    buffer = null;
    level.value = 0;
  };

  watch(
    [active, deviceId],
    async ([on, id]) => {
      stop();
      if (!on) return;
      error.value = null;
      const mine = turn;
      try {
        const opened = await navigator.mediaDevices.getUserMedia({
          audio: audioInputConstraints(id ?? undefined),
        });
        if (mine !== turn) {
          opened.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = opened;
        ctx = new AudioContext();
        analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(analyser);
        buffer = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          readLevel();
          frame = requestAnimationFrame(tick);
        };
        tick();
      } catch (e) {
        if (mine !== turn) return;
        error.value = e instanceof Error ? e : new Error(String(e));
        stop();
      }
    },
    { immediate: true }
  );

  onScopeDispose(stop);

  return { level, error };
}
