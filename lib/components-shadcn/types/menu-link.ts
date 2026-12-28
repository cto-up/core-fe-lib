import { type Role } from "../../openapi/core/models/Role";

export interface MenuItem {
  /** Stable identity for the row's key and open state. Set it on generated
   *  rows (one per record) — two records may share a title. Defaults to the
   *  title. */
  id?: string;
  title: string;
  caption?: string;
  icon?: string;
  link?: string;
  /** Extra route prefixes that count as this item for the active highlight,
   *  for pages that live outside `link` (e.g. `/agents/employees` for a
   *  list at `/agents/list`). */
  activePaths?: string[];
  requiredPrivilege?: Role;
  linkType?: string;
  badge?: number;
  /** Names an empty element under the item's link, id `sidebar-panel-<panel>`,
   *  that the app fills (a Teleport) with navigation of its own, such as a
   *  notebook's page tree. Clicking an item with a panel keeps an
   *  auto-closing sidebar open, since the panel is what the click reveals.
   *  A filled panel folds from a chevron beside the link. */
  panel?: string;
  /** Runs in place of a navigation, for an entry without a link: the desktop
   *  sidebar stays as it is, and the phone's menu closes first. */
  action?: () => void;
  /** Draws a thin line above it, unless it is the first: another kind of
   *  entry starts here. */
  separated?: boolean;
  items?: MenuItem[];
}

export interface MenuLink {
  /** Section label. Omitted only by a shared-section contributor, which
   *  declares `sectionId` instead and lets the shell supply the label; every
   *  link the shell hands to the sidebar has one. */
  title?: string;
  caption?: string;
  icon: string;
  items?: MenuItem[];
  link?: string;
  hasExpansion?: boolean;
  /** Stamped by the shell with the originating module's id; consumers can use
   *  it to drive hub-side grouping/reordering transforms. */
  moduleId?: string;
  /** Marks this link as a contribution to a shared section: every link
   *  declaring the same id is merged into one sidebar section, positioned
   *  where the first contributor sits. `title`/`caption` are then supplied by
   *  the shell from `layout.navigation.<sectionId>`, not by the contributors —
   *  two modules cannot agree on one label, and left to themselves they ship
   *  two sections with the same name. */
  sectionId?: string;
  /** Sort key among contributions to the same `sectionId` (ascending, default
   *  0, ties keep registration order). Item order inside a shared section is a
   *  product decision, and registration order cannot express it: the section
   *  itself is anchored at its first contributor, so reordering the registry to
   *  move an item also moves the whole section. */
  sectionOrder?: number;
}

/** How the side menu is drawn: "plain", or "tab", its open entry running into
 * the page (AppSidebarBody). */
export type SidebarLook = "plain" | "tab";
