<template>
  <AppSidebar
    :visible="visible"
    :sidebar-width="sidebarWidth"
    :sidebar-expanded="sidebarExpanded"
    :is-mobile="isMobile"
    :mobile-open="mobileOpen"
    :resize-label="labels.resize"
    :look="look"
    @update:mobile-open="$emit('update:mobileOpen', $event)"
    @resize="$emit('resize', $event)"
    @update:resizing="$emit('update:resizing', $event)"
  >
    <template #default="{ expanded }">
      <template v-for="section in sections" :key="section.title">
        <!-- A section with a single entry is that entry, with no header. -->
        <div
          v-if="!section.items?.length"
          class="sidebar-section border-b"
          :class="expanded ? 'px-4 py-2' : 'p-2'"
        >
          <div class="sidebar-row">
            <SidebarLink
              :title="section.title"
              :link="section.link"
              :active-paths="section.activePaths"
              :caption="section.caption"
              :badge="section.badge"
              :icon-component="resolveIcon(section.icon)"
              :expanded="expanded"
              @click="$emit('navigate', section)"
            />
          </div>
        </div>
        <AppSidebarSection
          v-else
          :title="section.title"
          :expanded="expanded"
          :open="isSectionOpen(section.title)"
          @update:open="setSectionOpen(section.title, $event)"
        >
          <template #icon>
            <component
              :is="resolveIcon(section.icon)"
              v-if="section.icon"
              class="h-4 w-4 flex-shrink-0"
            />
          </template>

          <!-- Plain (non-sub-grouped) items — recursive to support nested groups -->
          <SidebarItemTree
            :items="section.items.filter((i) => !i.linkType)"
            :expanded="expanded"
            :resolve-icon="resolveIcon"
            @navigate="(i) => $emit('navigate', i)"
          />

          <!-- Privilege-gated sub-groups -->
          <template v-for="sub in subGroups" :key="sub.linkType">
            <SidebarItemTree
              v-if="itemsOf(section, sub).length === 1"
              :items="itemsOf(section, sub)"
              :expanded="expanded"
              :resolve-icon="resolveIcon"
              @navigate="(i) => $emit('navigate', i)"
            />
            <li v-else-if="itemsOf(section, sub).length" class="space-y-1">
              <Collapsible v-model:open="subGroupOpen[sub.linkType]">
                <CollapsibleTrigger
                  class="sidebar-row sidebar-row-main flex items-center w-full justify-start rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                  :class="!expanded && 'px-2'"
                >
                  <component
                    :is="sub.iconComponent"
                    class="sidebar-icon h-4 w-4"
                    :class="expanded && 'mr-2'"
                  />
                  <span v-show="expanded">{{ sub.label }}</span>
                  <ChevronDown
                    v-show="expanded"
                    class="ml-auto h-4 w-4 transition-transform duration-200"
                    :class="subGroupOpen[sub.linkType] && 'rotate-180'"
                  />
                </CollapsibleTrigger>
                <CollapsibleContent class="space-y-1 pl-4 pt-1">
                  <div
                    v-for="item in itemsOf(section, sub)"
                    :key="item.title"
                    class="sidebar-row"
                  >
                    <SidebarLink
                      :title="item.title"
                      :link="item.link"
                      :active-paths="item.activePaths"
                      :caption="item.caption"
                      :badge="item.badge"
                      :icon-component="resolveIcon(item.icon)"
                      :expanded="expanded"
                      @click="$emit('navigate')"
                    />
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </li>
          </template>
        </AppSidebarSection>
      </template>
    </template>

    <template v-if="$slots.art" #art><slot name="art" /></template>

    <template #footer="{ expanded }">
      <slot name="footer">
        <!-- Utility zone: not navigation, so it sits below the sections and
             stays put while the menu scrolls. -->
        <div v-if="showHelp" class="sidebar-help px-2 pb-3">
          <div class="sidebar-row">
            <SidebarLink
              :title="labels.help ?? 'Help & contact'"
              :caption="labels.helpCaption"
              :icon-component="LifeBuoy"
              :expanded="expanded"
              @click="$emit('help')"
            />
          </div>
        </div>
        <p
          v-show="expanded"
          class="sidebar-version text-xs text-foreground/50 text-center transition-opacity duration-300"
        >
          {{ labels.version ?? "Version" }} {{ version }}
        </p>
      </slot>
    </template>
  </AppSidebar>
</template>

<script lang="ts" setup>
import { computed, provide, ref, type Component } from "vue";
import AppSidebar from "./AppSidebar.vue";
import AppSidebarSection from "./AppSidebarSection.vue";
import SidebarLink from "./SidebarLink.vue";
import SidebarItemTree from "./SidebarItemTree.vue";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { ChevronDown, LifeBuoy } from "lucide-vue-next";
import { useSidebarSectionState } from "../composables/useSidebarSectionState";
import { promoteSoleItems } from "../shell/menu-layout";
import type { SidebarLinkPath } from "./SidebarLink.vue";
import type { SidebarLook } from "../types/menu-link";

export interface SidebarMenuItem {
  /** Row identity for key + open state (see MenuItem.id). */
  id?: string;
  title: string;
  caption?: string;
  icon?: string;
  link?: string;
  /** Extra route prefixes that highlight this item (see MenuItem.activePaths). */
  activePaths?: string[];
  /** Marker tying this item to a sub-group renderer (see SidebarSubGroup). */
  linkType?: string;
  badge?: number;
  /** An element under the link the app fills (see MenuItem.panel). */
  panel?: string;
  /** See MenuItem.action. */
  action?: () => void;
  /** See MenuItem.separated. */
  separated?: boolean;
  /** Nested children — renders as a Collapsible sub-tree (see SidebarItemTree). */
  items?: SidebarMenuItem[];
}

export type SidebarMenuSection = SidebarMenuItem;

export interface SidebarTopSection {
  title: string;
  icon: string;
  items: SidebarMenuItem[];
}

export interface SidebarSubGroup {
  /** Matches SidebarMenuItem.linkType */
  linkType: string;
  iconComponent: Component;
  label: string;
  /** Optional privilege key; if set, `canAccess(key)` must be truthy. */
  requiredPrivilege?: unknown;
}

/**
 * SaaS sidebar with module sections + privilege-gated sub-groups.
 *
 * The caller supplies the menu data (`menuLinks`), optional top/trailing
 * sections, the sub-group catalog, and a `canAccess` predicate that closes
 * over its own auth store. This keeps AppMainSidebar independent of any
 * specific Role enum or store implementation.
 */
const props = withDefaults(
  defineProps<{
    visible: boolean;
    sidebarWidth: number;
    sidebarExpanded: boolean;
    isMobile: boolean;
    mobileOpen?: boolean;
    menuLinks: SidebarMenuSection[];
    topSection?: SidebarTopSection;
    trailingSections?: SidebarMenuSection[];
    subGroups?: SidebarSubGroup[];
    canAccess?: (privilege: unknown) => boolean;
    resolveIcon: (name?: string) => Component;
    version?: string;
    labels?: {
      version?: string;
      help?: string;
      helpCaption?: string;
      /** Names the drag handle that resizes the sidebar; none, no handle. */
      resize?: string;
    };
    sectionStateKey?: string;
    /** Show the "Help & contact" utility entry above the version line. */
    showHelp?: boolean;
    look?: SidebarLook;
  }>(),
  {
    mobileOpen: false,
    topSection: undefined,
    trailingSections: () => [],
    subGroups: () => [],
    canAccess: () => true,
    version: "",
    labels: () => ({}),
    sectionStateKey: "sidebar-sections-open",
    showHelp: false,
    look: "plain",
  }
);

defineEmits<{
  "update:mobileOpen": [value: boolean];
  navigate: [item?: SidebarMenuItem];
  help: [];
  resize: [width: number | null];
  "update:resizing": [value: boolean];
}>();

const { isSectionOpen, setSectionOpen } = useSidebarSectionState(
  props.sectionStateKey
);

// Per-sub-group collapse state (in-memory; sub-groups are nested so each
// section instance shares this map keyed by sub-group linkType).
const subGroupOpen = ref<Record<string, boolean>>({});

const itemsOf = (section: SidebarMenuSection, sub: SidebarSubGroup) =>
  (section.items ?? []).filter((i) => i.linkType === sub.linkType);

// Top ("loose", e.g. super-admin), module, then trailing (e.g. tenant admin)
// sections. Entries of a sub-group the person cannot open are dropped first,
// so a section is counted by what they actually see.
const sections = computed<SidebarMenuSection[]>(() => {
  const open = new Set(
    props.subGroups
      .filter(
        (s) => !s.requiredPrivilege || props.canAccess(s.requiredPrivilege)
      )
      .map((s) => s.linkType)
  );
  return [
    ...(props.topSection ? [props.topSection] : []),
    ...props.menuLinks,
    ...props.trailingSections,
  ]
    .map((s) => ({
      ...s,
      items: s.items?.filter((i) => !i.linkType || open.has(i.linkType)),
    }))
    .filter((s: SidebarMenuSection) => s.link || s.items?.length)
    .map(promoteSoleItems);
});

// Every nav link path, flattened, so each SidebarLink can resolve active state
// by LONGEST prefix match instead of any-ancestor — otherwise a section-index
// link like `/lms` lights up on every `/lms/*` page (incl. sibling sections).
function collectPaths(items?: SidebarMenuItem[]): SidebarLinkPath[] {
  return (items ?? []).flatMap((it) => [
    ...(it.link
      ? [it.link, ...(it.activePaths ?? [])].map((prefix) => ({
          link: it.link!,
          prefix,
        }))
      : []),
    ...collectPaths(it.items),
  ]);
}
const allLinkPaths = computed(() => collectPaths(sections.value));
provide("sidebarLinkPaths", allLinkPaths);
</script>
