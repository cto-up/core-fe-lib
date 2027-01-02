<!-- eslint-disable vue/multi-word-component-names -- shadcn primitive name -->
<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useEventListener } from "@vueuse/core";
import { Check, CircleAlert, TriangleAlert } from "lucide-vue-next";
import { MAX_TOASTS, pauseToasts, resumeToasts, useToast } from "./use-toast";
import Toast from "./Toast.vue";
import ToastTitle from "./ToastTitle.vue";
import ToastDescription from "./ToastDescription.vue";
import ToastClose from "./ToastClose.vue";

const { toasts, dismiss } = useToast();

// The newest show; an older one that waits for the person comes back as they
// are closed.
const visible = computed(() => toasts.value.slice(-MAX_TOASTS));
const waiting = computed(() => toasts.value.length - visible.value.length);

const keyOf = (toast: { id: string; shown: number }) =>
  `${toast.id}-${toast.shown}`;
// A toast taken away from under the pointer sends no "pointer left".
watch(
  () => visible.value.map(keyOf),
  (now, before) => {
    for (const key of before.filter((k) => !now.includes(k))) release(key);
  }
);
function release(key: string) {
  resumeToasts(`pointer:${key}`);
  resumeToasts(`focus:${key}`);
}

const onTab = () =>
  document.hidden ? pauseToasts("tab") : resumeToasts("tab");
useEventListener(document, "visibilitychange", onTab);
onTab();
onUnmounted(() => {
  resumeToasts("tab");
  visible.value.map(keyOf).forEach(release);
});

// Only the full-screen element's subtree is drawn while one is full screen.
const target = ref<string | Element>(document.fullscreenElement ?? "body");
useEventListener(document, "fullscreenchange", () => {
  target.value = document.fullscreenElement ?? "body";
});

// With the solid fill gone, the icon is what carries severity at a glance.
const ICONS = {
  fault: CircleAlert,
  warning: TriangleAlert,
  destructive: TriangleAlert,
} as const;

// Which reference chip was just copied, so the confirmation is per-toast.
const copiedId = ref<string | null>(null);

async function copyReference(id: string, reference: string) {
  try {
    await navigator.clipboard.writeText(reference);
    copiedId.value = id;
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = null;
    }, 1500);
  } catch {
    // Clipboard denied — the reference is still on screen to read out.
  }
}
</script>

<template>
  <Teleport :to="target">
    <!--
      pointer-events-none on the VIEWPORT (toasts themselves keep
      pointer-events-auto) so the empty/padded container never swallows taps.
      Without it, this fixed top-0 z-[100] full-width bar sits ON TOP of the
      z-40 app header and its p-4 padding blocks the top of the header buttons —
      the cause of "have to tap the header buttons several times" on mobile.
      On mobile it also sits at top-16 (below the h-16 header) so a *visible*
      toast never overlaps the header either; desktop is unchanged (bottom-right).
    -->
    <div
      class="pointer-events-none fixed top-16 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]"
    >
      <TransitionGroup
        name="toast"
        tag="div"
        aria-live="polite"
        aria-relevant="additions"
        class="flex flex-col-reverse gap-2 sm:flex-col"
      >
        <Toast
          v-for="toast in visible"
          :key="keyOf(toast)"
          :variant="toast.variant"
          :role="
            toast.variant && toast.variant !== 'default' ? 'alert' : undefined
          "
          :class="toast.action || toast.reference ? 'items-start' : undefined"
          @pointerenter="pauseToasts(`pointer:${keyOf(toast)}`)"
          @pointerleave="resumeToasts(`pointer:${keyOf(toast)}`)"
          @focusin="pauseToasts(`focus:${keyOf(toast)}`)"
          @focusout="resumeToasts(`focus:${keyOf(toast)}`)"
        >
          <component
            :is="ICONS[toast.variant as keyof typeof ICONS]"
            v-if="toast.variant && toast.variant in ICONS"
            class="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <div class="grid flex-1 gap-1">
            <ToastTitle v-if="toast.title">
              {{ toast.title }}
            </ToastTitle>
            <ToastDescription v-if="toast.description">
              {{ toast.description }}
            </ToastDescription>

            <!-- Report affordance + error reference. Styled from currentColor so
                 it stays legible on the destructive, warning and default grounds
                 without knowing which one it is on. -->
            <div
              v-if="toast.action || toast.reference"
              class="mt-2 flex flex-wrap items-center gap-2"
            >
              <button
                v-if="toast.action"
                type="button"
                class="inline-flex h-7 items-center rounded-md border border-current px-2.5 text-xs font-medium opacity-90 transition hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
                @click="toast.action.onClick()"
              >
                {{ toast.action.label }}
              </button>
              <button
                v-if="toast.reference"
                type="button"
                class="inline-flex h-7 items-center rounded-md px-1.5 font-mono text-[11px] opacity-60 transition hover:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current"
                :title="toast.reference"
                @click="copyReference(toast.id, toast.reference)"
              >
                <Check v-if="copiedId === toast.id" class="h-3.5 w-3.5" />
                <template v-else>{{ toast.reference }}</template>
              </button>
            </div>
          </div>
          <ToastClose @close="dismiss(toast.id)" />
          <span
            v-if="toast.deadline"
            class="toast-countdown !ml-0 absolute inset-x-0 bottom-0 h-1 origin-left bg-current opacity-40"
            :style="{ animationDuration: `${toast.deadline}ms` }"
            aria-hidden="true"
          />
        </Toast>
      </TransitionGroup>
      <span
        v-if="waiting"
        class="m-1 self-end rounded-full border bg-background px-2 py-0.5 text-xs text-foreground shadow"
        >+{{ waiting }}</span
      >
    </div>
  </Teleport>
</template>

<style scoped>
.toast-countdown {
  animation: toast-countdown linear forwards;
}

@keyframes toast-countdown {
  to {
    transform: scaleX(0);
  }
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-leave-active {
  pointer-events: none;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
