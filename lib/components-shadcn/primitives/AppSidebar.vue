<template>
  <div>
    <!-- Desktop sidebar -->
    <aside
      v-if="visible"
      class="sidebar h-screen overflow-hidden bg-background fixed top-0 left-0 z-50 hidden lg:block"
      :class="[
        sidebarExpanded ? 'border-r shadow-sm' : '',
        resizing ? '' : 'transition-all duration-300',
      ]"
      :style="{ width: `${sidebarWidth}px` }"
    >
      <div class="relative h-full flex flex-col justify-between">
        <!-- Body -->
        <ScrollArea style="height: calc(100vh - 64px)">
          <div class="py-4">
            <slot :expanded="sidebarExpanded" />
          </div>
        </ScrollArea>

        <!-- Footer. Stays visible when collapsed — it can hold actionable
             items (help, settings) that must survive the icon-only state; it
             is up to the slot content to hide its own text labels. -->
        <div
          v-if="$slots.footer"
          class="border-t transition-all duration-300 py-4"
        >
          <slot name="footer" :expanded="sidebarExpanded" />
        </div>
      </div>
      <button
        v-if="resizeLabel && sidebarExpanded"
        type="button"
        class="group absolute right-0 top-0 z-10 h-full w-2 cursor-col-resize focus-visible:outline-none"
        :aria-label="resizeLabel"
        :title="resizeLabel"
        data-test="sidebar-resize"
        @pointerdown="startResize"
        @keydown="keyResize"
        @dblclick="emit('resize', null)"
      >
        <span
          aria-hidden="true"
          class="ml-auto block h-full w-0.5 bg-transparent group-hover:bg-ring group-focus-visible:bg-ring"
          :class="resizing ? 'bg-ring' : ''"
        />
      </button>
    </aside>

    <!-- Mobile sidebar (Sheet) -->
    <Sheet
      v-if="visible && isMobile"
      :open="mobileOpen"
      @update:open="$emit('update:mobileOpen', $event)"
    >
      <SheetContent side="left" class="w-80 p-0" :show-close="false">
        <div class="relative h-full flex flex-col justify-between">
          <!-- Body -->
          <ScrollArea style="height: calc(100vh - 64px)">
            <div class="py-4">
              <slot :expanded="true" :is-mobile="true" />
            </div>
          </ScrollArea>
          <div
            v-if="$slots.footer"
            class="border-t transition-all duration-300 py-4"
          >
            <slot name="footer" :expanded="true" />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { Sheet, SheetContent } from "../ui/sheet";
import { ScrollArea } from "../ui/scroll-area";

/**
 * Generic sidebar shell — desktop fixed + mobile Sheet variants.
 *
 * The consumer controls visibility (e.g. only logged-in users) and supplies the
 * section list via the default slot. The desktop variant has no header bar —
 * nav sections start at the top and the expand/collapse control lives in the
 * app navbar. The mobile Sheet keeps a header (branding + close) via the
 * `mobileHeader` slot.
 *
 *   <AppSidebar
 *     :visible="userStore.isLogged"
 *     :sidebar-width="appStore.wrapperLeftOffset"
 *     :sidebar-expanded="appStore.sidebarExpand"
 *     :is-mobile="isMobile"
 *     v-model:mobile-open="mobileSidebarOpen"
 *   >
 *     <template #default="{ expanded }">
 *       <AppSidebarSection ... />
 *     </template>
 *     <template #footer><span>v1.0</span></template>
 *   </AppSidebar>
 */
const props = defineProps<{
  visible: boolean;
  sidebarWidth: number;
  sidebarExpanded: boolean;
  isMobile?: boolean;
  mobileOpen?: boolean;
  /** Names the drag handle on the desktop sidebar's edge; none, no handle. */
  resizeLabel?: string;
}>();

const emit = defineEmits<{
  "update:mobileOpen": [value: boolean];
  /** The width the person dragged to; null asks for the default back. */
  resize: [width: number | null];
  "update:resizing": [value: boolean];
}>();

const resizing = ref(false);
const STEP = 16;

function setResizing(value: boolean) {
  resizing.value = value;
  emit("update:resizing", value);
}

function startResize(e: PointerEvent) {
  if (e.button !== 0) return;
  e.preventDefault();
  const x0 = e.clientX;
  const w0 = props.sidebarWidth;
  const move = (ev: PointerEvent) => emit("resize", w0 + ev.clientX - x0);
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    setResizing(false);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  setResizing(true);
}

function keyResize(e: KeyboardEvent) {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  emit("resize", props.sidebarWidth + (e.key === "ArrowRight" ? STEP : -STEP));
}
</script>
