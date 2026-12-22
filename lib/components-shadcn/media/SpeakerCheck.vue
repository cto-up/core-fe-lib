<!--
  SpeakerCheck — pick where the voices play, then prove it: Test plays one
  second of sound on the chosen device. The sibling of MicCheck, with the same
  contract: `v-model` a device id, null for the browser's default. A browser
  that cannot choose an output gets one line instead of an empty list.
-->
<template>
  <div
    class="min-w-0 rounded-2xl border bg-card px-3 py-2.5"
    data-test="speaker-check"
  >
    <p
      v-if="!selectable"
      class="text-xs text-muted-foreground sm:text-sm"
      data-test="speaker-check-unsupported"
    >
      {{ t("media.speaker.unsupported") }}
    </p>
    <div v-else class="flex min-w-0 items-center gap-2">
      <Volume2 class="h-4 w-4 shrink-0 text-muted-foreground" />
      <select
        :value="shown ?? ''"
        :aria-label="t('media.speaker.label')"
        data-test="speaker-check-device"
        class="h-9 min-w-0 flex-1 rounded-xl border bg-background px-2 text-xs sm:text-sm"
        @change="onPick"
      >
        <option value="">{{ t("media.speaker.default") }}</option>
        <option v-for="d in devices" :key="d.deviceId" :value="d.deviceId">
          {{ d.label }}
        </option>
      </select>
      <button
        type="button"
        :disabled="playing"
        class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border bg-background px-3 text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 sm:text-xs"
        :aria-label="t('media.speaker.test')"
        data-test="speaker-check-test"
        @click="test"
      >
        <Volume2 class="h-3.5 w-3.5" />
        <span class="hidden sm:inline">{{
          playing ? t("media.speaker.playing") : t("media.speaker.test")
        }}</span>
      </button>
    </div>
    <p
      v-if="failed"
      role="alert"
      class="mt-2 text-[11px] text-error sm:text-xs"
      data-test="speaker-check-error"
    >
      {{ t("media.speaker.couldNotPlay") }}
    </p>
  </div>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Volume2 } from "lucide-vue-next";
import {
  listAudioOutputs,
  outputSelectable,
  playTestSound,
  resolveOutputDeviceId,
  type AudioOutputDevice,
} from "./audioOutput";

const props = defineProps<{
  /** The chosen audio output device id; null = the browser's default. */
  modelValue?: string | null;
}>();
const emit = defineEmits<{ "update:modelValue": [deviceId: string | null] }>();

const { t } = useI18n();
const selectable = outputSelectable();
const devices = ref<AudioOutputDevice[]>([]);
const playing = ref(false);
const failed = ref(false);

/** An unplugged device reads Default, which is where the sound goes. */
const shown = computed(() =>
  resolveOutputDeviceId(devices.value, props.modelValue ?? null)
);

async function enumerate(): Promise<void> {
  try {
    devices.value = listAudioOutputs(
      await navigator.mediaDevices.enumerateDevices(),
      t("media.speaker.label")
    );
  } catch {
    devices.value = [];
  }
}

// The browser names the outputs only once the microphone is allowed.
let permission: PermissionStatus | null = null;
let gone = false;
async function watchPermission() {
  try {
    const status = await navigator.permissions.query({
      name: "microphone" as PermissionName,
    });
    if (gone) return;
    status.addEventListener("change", enumerate);
    permission = status;
  } catch {
    // No Permissions API for the microphone, or no event on it: devicechange
    // is all there is.
  }
}

onMounted(() => {
  if (!selectable) return;
  void enumerate();
  void watchPermission();
  navigator.mediaDevices?.addEventListener?.("devicechange", enumerate);
});
onBeforeUnmount(() => {
  gone = true;
  permission?.removeEventListener("change", enumerate);
  navigator.mediaDevices?.removeEventListener?.("devicechange", enumerate);
});

async function test() {
  playing.value = true;
  failed.value = false;
  try {
    await playTestSound(shown.value);
  } catch {
    failed.value = true;
  } finally {
    playing.value = false;
  }
}

function onPick(e: Event) {
  failed.value = false;
  emit("update:modelValue", (e.target as HTMLSelectElement).value || null);
}
</script>
