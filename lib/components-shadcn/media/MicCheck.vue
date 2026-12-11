<!--
  MicCheck — pick the microphone, then prove it works: a probe stream
  meters the chosen device's live level (ported from the skeells trainer's
  mic check, for every host where a user can speak). The choice is the
  caller's — `v-model` a device id, null for the browser's default — and it
  is self-contained: devices are enumerated and re-read when permission
  finally names them or a device is plugged in.
-->
<template>
  <div
    class="min-w-0 rounded-2xl border bg-card px-3 py-2.5"
    data-test="mic-check"
  >
    <div class="flex min-w-0 items-center gap-2">
      <Mic
        class="h-4 w-4 shrink-0"
        :class="warn ? 'text-amber-500' : 'text-muted-foreground'"
      />
      <select
        :value="modelValue ?? ''"
        :disabled="disabled"
        :aria-label="t('media.mic.label')"
        data-test="mic-check-device"
        class="h-9 min-w-0 flex-1 rounded-xl border bg-background px-2 text-xs sm:text-sm"
        @change="onPick"
      >
        <option value="">
          {{ t("media.mic.default") }}
        </option>
        <option v-for="d in devices" :key="d.deviceId" :value="d.deviceId">
          {{ d.label }}
        </option>
      </select>
      <button
        type="button"
        :disabled="disabled"
        class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border bg-background px-3 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
        :aria-label="testing ? t('media.mic.stopTest') : t('media.mic.test')"
        :aria-pressed="testing"
        data-test="mic-check-test"
        @click="testing = !testing"
      >
        <Square v-if="testing" class="h-3 w-3 fill-current" />
        <Mic v-else class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">{{
          testing ? t("media.mic.stopTest") : t("media.mic.test")
        }}</span>
      </button>
    </div>

    <div
      v-if="testing && !probe.error.value"
      class="mt-2 flex items-center gap-3"
    >
      <div class="relative grid h-8 w-8 shrink-0 place-items-center">
        <span
          class="absolute inset-0 rounded-full bg-current opacity-20 motion-safe:transition-transform motion-safe:duration-150"
          :class="tone"
          :style="{ transform: `scale(${0.6 + meterLevel * 0.6})` }"
          aria-hidden="true"
        />
        <Check
          v-if="hearing"
          class="relative h-4 w-4"
          :class="tone"
          aria-hidden="true"
        />
        <Mic v-else class="relative h-4 w-4" :class="tone" aria-hidden="true" />
      </div>
      <VoiceWave
        :level="meterLevel"
        :label="t('media.mic.level')"
        class="min-w-0 flex-1"
        :class="tone"
        data-test="mic-check-level"
      />
      <span
        class="w-24 shrink-0 text-[11px] font-medium sm:text-xs"
        :class="tone"
        aria-live="polite"
        data-test="mic-check-status"
      >
        {{ hearing ? t("media.mic.hearing") : t("media.mic.listening") }}
      </span>
    </div>

    <p
      v-if="probe.error.value"
      role="alert"
      class="mt-2 text-[11px] text-error sm:text-xs"
      data-test="mic-check-error"
    >
      {{ t("media.mic.couldNotOpen") }}
    </p>
    <p
      v-else-if="warn"
      class="mt-2 flex items-start gap-1.5 text-[11px] text-amber-700 sm:text-xs dark:text-amber-300"
      data-test="mic-check-noinput"
    >
      <AlertTriangle class="mt-px h-3.5 w-3.5 shrink-0" />
      <span>
        {{ t("media.mic.noInput") }}
        {{
          devices.length > 1
            ? t("media.mic.noInputMulti")
            : t("media.mic.noInputSingle")
        }}
      </span>
    </p>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { AlertTriangle, Check, Mic, Square } from "lucide-vue-next";
import {
  micLevelForMeter,
  shouldWarnNoInput,
  VOICE_LEVEL_THRESHOLD,
  type AudioInputDevice,
  listAudioInputs,
  resolveInputDeviceId,
} from "./audioInput";
import { useMicProbe } from "./useMicProbe";
import VoiceWave from "./VoiceWave.vue";

const props = defineProps<{
  /** The chosen audio input device id; null = the browser's default. */
  modelValue?: string | null;
  disabled?: boolean;
  /** Start the test on mount: a lobby shows the level without a click. */
  autoTest?: boolean;
}>();
const emit = defineEmits<{ "update:modelValue": [deviceId: string | null] }>();

const { t } = useI18n();

const devices = ref<AudioInputDevice[]>([]);
const testing = ref(false);

async function enumerate(): Promise<void> {
  try {
    devices.value = listAudioInputs(
      await navigator.mediaDevices.enumerateDevices(),
      t("media.mic.label")
    );
  } catch {
    // No media devices in this context: the default option still stands.
    devices.value = [];
  }
}

onMounted(() => {
  if (props.autoTest && !props.disabled) testing.value = true;
  void enumerate();
  navigator.mediaDevices?.addEventListener?.("devicechange", enumerate);
});
onBeforeUnmount(() => {
  navigator.mediaDevices?.removeEventListener?.("devicechange", enumerate);
});

// Disabled means the host is about to open the mic itself (a call, a
// recording): one stream at a time, so the test stops.
watch(
  () => props.disabled,
  (off) => {
    if (off) testing.value = false;
  }
);

const picked = computed(() => props.modelValue ?? null);
const probe = useMicProbe(picked, testing);
const meterLevel = computed(() => micLevelForMeter(probe.level.value));

// Permission names the devices: once a probe has opened the mic, the list
// is worth reading again.
watch(
  () => probe.error.value === null && testing.value,
  (opened) => {
    if (opened) void enumerate();
  }
);

// The "we are not picking anything up" warning: the test has run a while
// and the level has never crossed the voice threshold.
const warn = ref(false);
let startedAt: number | null = null;
let lastVoiceAt: number | null = null;
let warnTimer: ReturnType<typeof setInterval> | null = null;
watch(testing, (on) => {
  warn.value = false;
  startedAt = on ? Date.now() : null;
  lastVoiceAt = null;
  if (warnTimer) clearInterval(warnTimer);
  warnTimer = on
    ? setInterval(() => {
        if (probe.level.value >= VOICE_LEVEL_THRESHOLD)
          lastVoiceAt = Date.now();
        warn.value = shouldWarnNoInput({
          startedAt,
          lastVoiceAt,
          now: Date.now(),
        });
      }, 500)
    : null;
});
onBeforeUnmount(() => {
  if (warnTimer) clearInterval(warnTimer);
});

/** Heard a voice within the last second: the wave turns to "we hear you". */
const hearing = ref(false);
let heardAt = 0;
let hearingTimer: ReturnType<typeof setInterval> | null = null;
watch(testing, (on) => {
  hearing.value = false;
  heardAt = 0;
  if (hearingTimer) clearInterval(hearingTimer);
  hearingTimer = on
    ? setInterval(() => {
        const now = Date.now();
        if (probe.level.value >= VOICE_LEVEL_THRESHOLD) heardAt = now;
        hearing.value = now - heardAt < 1000;
      }, 100)
    : null;
});
onBeforeUnmount(() => {
  if (hearingTimer) clearInterval(hearingTimer);
});
const tone = computed(() => {
  if (warn.value) return "text-amber-500";
  return hearing.value ? "text-emerald-500" : "text-muted-foreground";
});

function onPick(e: Event) {
  const id = (e.target as HTMLSelectElement).value;
  emit(
    "update:modelValue",
    id ? resolveInputDeviceId(devices.value, id) : null
  );
}
</script>
