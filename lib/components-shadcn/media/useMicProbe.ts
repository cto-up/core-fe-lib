import { onScopeDispose, ref, watch, type Ref } from "vue";

import { audioInputConstraints } from "./audioInput";
import { openLevelMeter, type LevelMeter } from "./trackLevel";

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
  let meter: LevelMeter | null = null;
  let follow: (() => void) | null = null;
  // A microphone can take seconds to open (the permission prompt): one that
  // opens after its probe was stopped is closed at once.
  let turn = 0;

  const stop = () => {
    turn++;
    follow?.();
    follow = null;
    meter?.close();
    meter = null;
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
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
        const m = openLevelMeter(opened);
        meter = m;
        follow = watch(m.level, (v) => (level.value = v));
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
