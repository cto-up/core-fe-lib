import { describe, expect, it } from "vitest";
import { arrangeMenu, nameSoleItems, promoteSoleItems } from "./menu-layout";
import type { MenuItem, MenuLink } from "../types/menu-link";

const t = (key: string) => key;
const leaf = (title: string): MenuItem => ({ title, link: `/${title}` });

describe("nameSoleItems", () => {
  it("gives the only entry its menu's name and icon", () => {
    const [files] = nameSoleItems([
      { title: "Files", icon: "folder", items: [leaf("Browse")] },
    ]);
    expect(files.items).toEqual([
      { title: "Files", icon: "folder", link: "/Browse" },
    ]);
  });

  it("leaves a menu with several entries and a shared-section entry alone", () => {
    const links: MenuLink[] = [
      { title: "Team", icon: "badge", items: [leaf("Agents"), leaf("Skills")] },
      { sectionId: "settings", icon: "settings", items: [leaf("Guardrails")] },
    ];
    expect(nameSoleItems(links)).toEqual(links);
  });
});

describe("promoteSoleItems", () => {
  it("replaces a parent by its only child, at any depth", () => {
    expect(
      promoteSoleItems({
        title: "Operations",
        items: [{ title: "Outbox", items: [leaf("Outbox")] }, leaf("Cron")],
      }).items
    ).toEqual([leaf("Outbox"), leaf("Cron")]);
    expect(
      promoteSoleItems({
        title: "Operations",
        items: [{ title: "Cron", items: [leaf("Jobs"), leaf("Logs")] }],
      })
    ).toEqual({ title: "Cron", items: [leaf("Jobs"), leaf("Logs")] });
  });

  it("keeps a parent that is a page, and a child that is a page and a branch", () => {
    const storefront: MenuItem = {
      title: "Storefront",
      link: "/space",
      items: [leaf("Catalog")],
    };
    expect(promoteSoleItems(storefront)).toEqual(storefront);
    const studio: MenuItem = { title: "Studio", items: [storefront] };
    expect(promoteSoleItems(studio)).toEqual(studio);
  });
});

describe("arrangeMenu", () => {
  const section = (
    moduleId: string,
    over: Partial<MenuLink> = {}
  ): MenuLink => ({
    moduleId,
    title: moduleId,
    icon: "circle",
    items: [leaf("a"), leaf("b")],
    ...over,
  });

  it("ends with AI Operations, Files and Operations", () => {
    const out = arrangeMenu(
      ["cron", "files", "secret", "llmops", "agent", "outbox", "credit"].map(
        (id) => section(id)
      ),
      t
    );
    expect(out.map((l) => l.title)).toEqual([
      "agent",
      "credit",
      "llmops",
      "files",
      "layout.navigation.operations.title",
    ]);
    expect(out.at(-1)?.items?.map((i) => i.title)).toEqual([
      "cron",
      "outbox",
      "secret",
    ]);
  });

  it("leaves a shared section in place, and adds no empty Operations", () => {
    const links = [
      section("secret", { sectionId: "settings", title: "Settings" }),
      section("agent"),
    ];
    expect(arrangeMenu(links, t)).toEqual(links);
  });
});
