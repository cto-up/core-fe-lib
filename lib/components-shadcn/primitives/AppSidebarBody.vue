<template>
  <div
    class="relative h-full flex flex-col justify-between"
    :class="look === 'tab' && ['sidebar-tab', sheet && 'sidebar-tab-sheet']"
  >
    <!-- Body -->
    <div
      ref="frame"
      class="relative min-h-0"
      style="height: calc(100vh - 64px)"
    >
      <ScrollArea class="h-full">
        <div ref="entries" class="sidebar-entries py-4">
          <slot />
        </div>
      </ScrollArea>
      <!-- Out of the flow, so that showing it never moves what is measured. -->
      <div
        v-if="look === 'tab' && $slots.art"
        ref="art"
        aria-hidden="true"
        class="pointer-events-none absolute bottom-0 left-0 pt-4"
        :class="!artFits && 'invisible'"
        data-test="sidebar-art"
      >
        <slot name="art" />
      </div>
    </div>

    <!-- Footer. Stays visible when collapsed — it can hold actionable
         items (help, settings) that must survive the icon-only state; it
         is up to the slot content to hide its own text labels. -->
    <div
      v-if="$slots.footer"
      class="sidebar-footer border-t transition-all duration-300 py-4"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useResizeObserver } from "@vueuse/core";
import { ScrollArea } from "../ui/scroll-area";
import type { SidebarLook } from "../types/menu-link";

/** The entries and the footer of AppSidebar, in the desktop sidebar and in the
 * phone's sheet. */
defineProps<{ look?: SidebarLook; sheet?: boolean }>();

const frame = ref<HTMLElement>();
const entries = ref<HTMLElement>();
const art = ref<HTMLElement>();
const artFits = ref(false);

useResizeObserver([frame, entries, art], () => {
  if (!frame.value || !entries.value || !art.value) return;
  artFits.value =
    entries.value.offsetHeight + art.value.offsetHeight <=
    frame.value.offsetHeight;
});
</script>

<style>
/* The "tab" look: the menu in its own colours (--sidebar-*), its open entry a
   tab that runs into the page.

   The frame keeps the page's tokens under other names, the menu inside maps
   the general tokens to its own, and the open row maps them back. So whatever
   is drawn in the menu follows, a panel an app teleports into it included. */
.sidebar-frame {
  --page-background: var(--background);
  --page-foreground: var(--foreground);
  --page-muted-foreground: var(--muted-foreground);
  --page-accent: var(--accent);
  --page-accent-foreground: var(--accent-foreground);
  --page-ring: var(--ring);
}
/* A page that fills the window with another ground says so. */
:root:has(main [data-page-ground="card"]) .sidebar-frame {
  --page-background: var(--card);
}

.sidebar-tab {
  --background: var(--sidebar-background);
  --foreground: var(--sidebar-foreground);
  --card: var(--sidebar-background);
  --card-foreground: var(--sidebar-foreground);
  --muted: var(--sidebar-accent);
  --muted-foreground: var(
    --sidebar-muted-foreground,
    var(--sidebar-foreground)
  );
  --accent: var(--sidebar-accent);
  --accent-foreground: var(--sidebar-accent-foreground);
  --primary: var(--sidebar-foreground);
  --primary-foreground: var(--sidebar-background);
  --link: var(--sidebar-foreground);
  --border: var(--sidebar-border);
  --ring: var(--sidebar-ring);
  --sidebar-row-icon: var(--sidebar-icon, var(--sidebar-foreground));
  --sidebar-tab-radius: 14px;
  color: hsl(var(--foreground));
}

/* The first row starts under the top bar, curve included: the tab opens into
   the page, not into the bar. */
.sidebar-tab .sidebar-entries {
  padding-top: 44px;
}
.sidebar-tab .sidebar-section {
  border-color: transparent;
  padding: 8px 0 8px 14px;
}
.sidebar-tab .sidebar-title {
  padding-right: 20px;
  padding-left: 12px;
  color: hsl(var(--muted-foreground));
}
.sidebar-tab .sidebar-title:hover {
  color: hsl(var(--foreground));
}
.sidebar-tab .sidebar-footer {
  border-color: transparent;
  padding-left: 14px;
}
.sidebar-tab .sidebar-help {
  padding-inline: 0;
}
.sidebar-tab .sidebar-version {
  color: hsl(var(--muted-foreground));
}
.sidebar-tab [data-sidebar-panel] {
  padding-right: 14px;
}

.sidebar-tab .sidebar-row {
  position: relative;
  border-radius: var(--sidebar-tab-radius) 0 0 var(--sidebar-tab-radius);
}
.sidebar-tab .sidebar-row-main {
  height: 44px;
  border-radius: inherit;
  font-size: 15px;
  font-weight: 500;
  color: hsl(var(--foreground));
}
.sidebar-tab .sidebar-row :is(a, button) {
  --tw-ring-inset: inset;
}
.sidebar-tab .sidebar-row > button:not(.sidebar-row-main) {
  margin-right: 12px;
}
.sidebar-tab .sidebar-icon {
  width: 19px;
  height: 19px;
  color: hsl(var(--sidebar-row-icon));
}
/* A branch without a page of its own lines up with the links. */
.sidebar-tab .sidebar-row-main > .sidebar-icon {
  margin-right: 16px;
}
.sidebar-tab button.sidebar-row {
  padding-right: 20px;
}
.sidebar-tab .sidebar-badge {
  height: 20px;
  min-width: 20px;
  font-size: 12px;
  background: hsl(var(--sidebar-primary));
  color: hsl(var(--sidebar-primary-foreground));
}

.sidebar-tab .sidebar-row:has([aria-current="page"]) {
  --foreground: var(--page-foreground);
  --muted-foreground: var(--page-muted-foreground);
  --accent: var(--page-accent);
  --accent-foreground: var(--page-accent-foreground);
  --ring: var(--page-ring);
  --sidebar-row-icon: var(--sidebar-icon-active, var(--page-foreground));
  background: hsl(var(--page-background));
}
.sidebar-tab .sidebar-row-main[aria-current="page"] {
  background: none;
  font-weight: 600;
}
/* On the left, in the menu's margin: on the right it would cross the tab. The
   scroll area sets its side inline. */
.sidebar-tab [data-orientation="vertical"].touch-none {
  right: auto !important;
  left: 0 !important;
}
/* The concave curves where the tab meets the page. */
.sidebar-tab:not(.sidebar-tab-sheet)
  .sidebar-row:has([aria-current="page"])::before,
.sidebar-tab:not(.sidebar-tab-sheet)
  .sidebar-row:has([aria-current="page"])::after {
  content: "";
  position: absolute;
  z-index: 1;
  right: 0;
  width: var(--sidebar-tab-radius);
  height: var(--sidebar-tab-radius);
  pointer-events: none;
  background: radial-gradient(
    circle at 0 var(--curve-from),
    transparent calc(var(--sidebar-tab-radius) - 0.5px),
    hsl(var(--page-background)) var(--sidebar-tab-radius)
  );
}
.sidebar-tab .sidebar-row::before {
  --curve-from: 0;
  bottom: 100%;
}
.sidebar-tab .sidebar-row::after {
  --curve-from: 100%;
  top: 100%;
}

/* On a phone no page stands beside the menu: a rounded row, no curves. */
.sidebar-tab-sheet .sidebar-entries {
  padding-top: 16px;
}
.sidebar-tab-sheet :is(.sidebar-section, .sidebar-footer) {
  padding-right: 14px;
}
.sidebar-tab-sheet .sidebar-row {
  border-radius: var(--sidebar-tab-radius);
}
</style>
