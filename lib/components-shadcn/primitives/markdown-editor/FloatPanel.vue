<template>
  <Teleport to="body">
    <div
      ref="panel"
      data-md-panel
      class="fixed z-[80] overflow-y-auto border bg-popover text-sm text-popover-foreground shadow-ambient"
      :class="
        phone
          ? 'inset-x-0 bottom-0 max-h-[55vh] rounded-t-xl p-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]'
          : 'max-h-[70vh] min-w-48 max-w-[min(26rem,calc(100vw-1rem))] rounded-lg p-1'
      "
      :style="phone ? undefined : { top: `${place.y}px`, left: `${place.x}px` }"
      @keydown="onKey"
    >
      <slot />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useMediaQuery } from "@vueuse/core";

// A small panel beside what it speaks of; on a phone, a sheet from the bottom
// that scrolls that thing above itself.
const props = withDefaults(
  defineProps<{
    anchor: () => DOMRect | null;
    /** Moves focus into the panel, as a menu does. */
    grab?: boolean;
  }>(),
  { grab: true }
);
const emit = defineEmits<{ close: [byKey: boolean] }>();
const phone = useMediaQuery("(max-width: 767px)");
const panel = ref<HTMLElement | null>(null);
const place = reactive({ x: -9999, y: 0 });

function put() {
  const el = panel.value;
  const at = props.anchor();
  if (!el || !at || phone.value) return;
  const { offsetWidth: w, offsetHeight: h } = el;
  place.x = Math.max(8, Math.min(at.left, window.innerWidth - w - 8));
  const below = at.bottom + 4;
  place.y =
    below + h <= window.innerHeight - 8 || at.top - h - 4 < 8
      ? Math.max(8, Math.min(below, window.innerHeight - h - 8))
      : at.top - h - 4;
}

function scrollerOf(el: Element | null): Element | null {
  for (let e = el; e; e = e.parentElement)
    if (
      /auto|scroll/.test(getComputedStyle(e).overflowY) &&
      e.scrollHeight > e.clientHeight
    )
      return e;
  return document.scrollingElement;
}
function clear() {
  const at = props.anchor();
  if (!phone.value || !at || !panel.value) return;
  const over = at.bottom + 12 - (window.innerHeight - panel.value.offsetHeight);
  const editor = document.elementFromPoint(
    at.left + 2,
    Math.max(1, at.top - 2)
  );
  if (over > 0) scrollerOf(editor)?.scrollBy({ top: over });
}

const items = () =>
  [
    ...(panel.value?.querySelectorAll<HTMLElement>("button, input, select") ??
      []),
  ].filter((e) => !(e as HTMLButtonElement).disabled);
function onKey(e: KeyboardEvent) {
  const typing = /^(INPUT|SELECT)$/.test((e.target as HTMLElement).tagName);
  if (typing || !/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)) return;
  e.preventDefault();
  const list = items();
  const at = list.indexOf(document.activeElement as HTMLElement);
  const to = {
    ArrowDown: at + 1,
    ArrowUp: at < 0 ? -1 : at - 1,
    Home: 0,
    End: -1,
  }[e.key]!;
  list[(to + list.length) % list.length]?.focus();
}
function onEscape(e: KeyboardEvent) {
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    emit("close", true);
  }
}
const outside = (e: PointerEvent) => {
  if (!panel.value?.contains(e.target as Node)) emit("close", false);
};

onMounted(async () => {
  await nextTick();
  put();
  clear();
  if (props.grab) items()[0]?.focus({ preventScroll: true });
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", onEscape, true);
  window.addEventListener("scroll", put, true);
  window.addEventListener("resize", put);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", outside, true);
  document.removeEventListener("keydown", onEscape, true);
  window.removeEventListener("scroll", put, true);
  window.removeEventListener("resize", put);
});
defineExpose({ put });
</script>
