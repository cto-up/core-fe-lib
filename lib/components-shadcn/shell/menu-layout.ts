import type { MenuItem, MenuLink } from "../types/menu-link";

/**
 * A menu declared with a single entry ("Files" > "Browse") is that entry: the
 * entry takes the menu's name. Runs on what a module declares, before
 * privileges filter it, so a menu merely cut down to one entry for this person
 * keeps the entry's own name.
 */
export function nameSoleItems(links: MenuLink[]): MenuLink[] {
  return links.map((link) =>
    link.sectionId ? { ...link, items: link.items?.map(named) } : named(link)
  );
}

function named<T extends MenuLink | MenuItem>(node: T): T {
  if (!node.items) return node;
  const items = node.items.map(named);
  const [only] = items;
  if (node.link || items.length !== 1 || only.items?.length) {
    return { ...node, items };
  }
  return {
    ...node,
    items: [
      {
        ...only,
        title: node.title ?? only.title,
        caption: node.caption ?? only.caption,
        icon: node.icon ?? only.icon,
      },
    ],
  };
}

/**
 * Replaces every parent that has one child by that child, at any depth. A
 * parent with its own page stays, and so does a child that is both a page and
 * a branch: a section header cannot navigate.
 */
export function promoteSoleItems(node: MenuItem): MenuItem {
  if (!node.items?.length) return node;
  const items = node.items.map(promoteSoleItems);
  const [only] = items;
  if (!node.link && items.length === 1 && !(only.link && only.items?.length)) {
    return only;
  }
  return { ...node, items };
}

const OPERATIONS_MODULES = ["cron", "outbox", "secret"];
const LAST_MODULES = ["llmops", "files"];

/**
 * The sidebar order every product shares: the product's own sections in
 * registration order, then AI Operations, Files and Operations, which the
 * layout follows with Administration. Operations folds the platform modules
 * into one section; one filed in a shared section stays there.
 */
export function arrangeMenu(
  links: MenuLink[],
  t: (key: string) => string
): MenuLink[] {
  const from = (id: string) =>
    links.filter((l) => !l.sectionId && l.moduleId === id);
  const last = LAST_MODULES.flatMap(from);
  const operations = OPERATIONS_MODULES.flatMap(from);
  const moved = new Set([...last, ...operations]);

  const out = [...links.filter((l) => !moved.has(l)), ...last];
  if (operations.length) {
    out.push({
      title: t("layout.navigation.operations.title"),
      caption: t("layout.navigation.operations.caption"),
      icon: "engineering",
      items: operations.map(({ title, caption, icon, items }) => ({
        title: title ?? "",
        caption,
        icon,
        items,
      })),
    });
  }
  return out;
}
