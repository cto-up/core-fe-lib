// @vitest-environment happy-dom
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import { describe, expect, it } from "vitest";
import SidebarLink from "./SidebarLink.vue";

function linkOf(props: { link?: string; href?: string }) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:p(.*)*", component: { render: () => null } }],
  });
  const w = mount(SidebarLink, {
    props: { title: "Notes", expanded: true, ...props },
    global: { plugins: [router] },
  });
  return w.get("a").attributes();
}

describe("SidebarLink", () => {
  it("gives an entry of the menu its address: the keyboard and a new tab need it", () => {
    const a = linkOf({ link: "/office/notes" });
    expect(a.href).toBe("/office/notes");
    expect(a.target).toBeUndefined();
  });

  it("opens a page outside the app in a new tab", () => {
    expect(linkOf({ href: "https://docs.example.com" })).toMatchObject({
      href: "https://docs.example.com",
      target: "_blank",
      rel: "noopener",
    });
  });
});
