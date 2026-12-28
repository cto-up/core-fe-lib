<template>
  <template v-for="(item, i) in items" :key="keyOf(item)">
    <!-- The chevron shows once the app has put something in the panel. -->
    <li
      v-if="item.panel && !item.items?.length"
      class="group/panel"
      :class="i > 0 && item.separated ? SEPARATED : 'rounded-md'"
    >
      <div class="sidebar-row flex items-center">
        <div class="min-w-0 flex-1">
          <SidebarLink
            :title="item.title"
            :link="item.link"
            :active-paths="item.activePaths"
            :caption="item.caption"
            :badge="item.badge"
            :icon-component="resolveIcon(item.icon)"
            :expanded="expanded"
            @click="
              setPanelOpen(item.panel, true);
              $emit('navigate', item);
            "
          />
        </div>
        <button
          v-if="expanded"
          type="button"
          class="ml-1 hidden h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-has-[[data-sidebar-panel]>*]/panel:flex"
          :aria-label="item.title"
          :aria-expanded="isPanelOpen(item.panel)"
          :data-test="`sidebar-panel-toggle-${item.panel}`"
          @click="setPanelOpen(item.panel, !isPanelOpen(item.panel))"
        >
          <ChevronDown
            class="h-4 w-4 transition-transform duration-200"
            :class="isPanelOpen(item.panel) && 'rotate-180'"
          />
        </button>
      </div>
      <!-- Closed, it hides its content, not itself: an app finds the panel on
           screen by its being displayed. -->
      <div
        v-show="expanded"
        :id="`sidebar-panel-${item.panel}`"
        data-sidebar-panel
        :class="!isPanelOpen(item.panel) && '[&>*]:hidden'"
        :data-test="`sidebar-panel-${item.panel}`"
      />
    </li>
    <li
      v-else-if="!item.items?.length"
      class="flex items-center"
      :class="i > 0 && item.separated ? SEPARATED : 'rounded-md'"
    >
      <div class="sidebar-row min-w-0 flex-1">
        <SidebarLink
          :title="item.title"
          :link="item.link"
          :active-paths="item.activePaths"
          :caption="item.caption"
          :badge="item.badge"
          :icon-component="resolveIcon(item.icon)"
          :expanded="expanded"
          @click="$emit('navigate', item)"
        />
      </div>
    </li>
    <li v-else class="space-y-1" :class="i > 0 && item.separated && SEPARATED">
      <Collapsible
        :open="isSectionOpen(keyOf(item))"
        @update:open="setSectionOpen(keyOf(item), $event)"
      >
        <!-- A parent with its own page: the label navigates, the chevron
             alone toggles, so opening the branch never leaves the page. -->
        <div v-if="item.link" class="sidebar-row flex items-center rounded-md">
          <div class="min-w-0 flex-1">
            <SidebarLink
              :title="item.title"
              :link="item.link"
              :active-paths="item.activePaths"
              :caption="item.caption"
              :badge="item.badge"
              :icon-component="resolveIcon(item.icon)"
              :expanded="expanded"
              @click="$emit('navigate', item)"
            />
          </div>
          <CollapsibleTrigger
            v-show="expanded"
            class="ml-1 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            :aria-label="item.title"
          >
            <ChevronDown
              class="h-4 w-4 transition-transform duration-200"
              :class="isSectionOpen(keyOf(item)) && 'rotate-180'"
            />
          </CollapsibleTrigger>
        </div>
        <CollapsibleTrigger
          v-else
          class="sidebar-row sidebar-row-main flex items-center w-full justify-start rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
          :class="!expanded && 'px-2'"
        >
          <component
            :is="resolveIcon(item.icon)"
            class="sidebar-icon h-4 w-4 flex-shrink-0"
            :class="expanded && 'mr-2'"
          />
          <span v-show="expanded" class="truncate text-left flex-1">
            {{ item.title }}
          </span>
          <ChevronDown
            v-show="expanded"
            class="ml-auto h-4 w-4 transition-transform duration-200"
            :class="isSectionOpen(keyOf(item)) && 'rotate-180'"
          />
        </CollapsibleTrigger>
        <CollapsibleContent class="space-y-1 pl-4 pt-1">
          <ul class="space-y-1">
            <SidebarItemTree
              :items="item.items"
              :expanded="expanded"
              :resolve-icon="resolveIcon"
              @navigate="(i) => $emit('navigate', i)"
            />
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </li>
  </template>
</template>

<script lang="ts" setup>
import { watch, type Component } from "vue";
import { useRoute } from "vue-router";
import { ChevronDown } from "lucide-vue-next";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import SidebarLink from "./SidebarLink.vue";
import { useSidebarSectionState } from "../composables/useSidebarSectionState";
import type { MenuItem } from "../types/menu-link";

const props = defineProps<{
  items?: MenuItem[];
  expanded: boolean;
  resolveIcon: (name?: string) => Component;
}>();

defineEmits<{ navigate: [item?: MenuItem] }>();

// A branch starts closed and keeps whatever the user last chose, across
// reloads.
const { isSectionOpen, setSectionOpen, hasSectionChoice } =
  useSidebarSectionState("sidebar-branches-open", { defaultOpen: false });

// A panel starts open, and the link above it opens it again.
const { isSectionOpen: isPanelOpen, setSectionOpen: setPanelOpen } =
  useSidebarSectionState("sidebar-panels-open");

const SEPARATED = "!mt-2 border-t pt-2";

const keyOf = (item: MenuItem) => item.id ?? item.title;

const route = useRoute();

// A branch holds the current page when its own link is the page, or any
// descendant's link (or activePaths) is a prefix of it.
function holdsRoute(item: MenuItem, path: string): boolean {
  const under = (p: string) => path === p || path.startsWith(p + "/");
  const descendant = (it: MenuItem): boolean =>
    [it.link, ...(it.activePaths ?? [])].some((p) => !!p && under(p)) ||
    (it.items ?? []).some(descendant);
  return item.link === path || (item.items ?? []).some(descendant);
}

// Open the branch that holds the current page, on navigation and when the
// rows arrive late (generated from fetched data). Only ever opens. On a
// reload the page is not a navigation: a branch the person left closed stays
// closed, and only one never chosen opens for the page.
watch(
  [() => route?.path, () => props.items],
  ([path], old) => {
    if (!path) return;
    const navigated = !!old && old[0] !== undefined && old[0] !== path;
    for (const item of props.items ?? []) {
      const key = keyOf(item);
      if (!item.items?.length || !holdsRoute(item, path)) continue;
      if (navigated || !hasSectionChoice(key)) setSectionOpen(key, true);
    }
  },
  { immediate: true }
);
</script>
