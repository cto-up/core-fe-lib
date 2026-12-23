import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import AppMobileTabBar from "./AppMobileTabBar.vue";

const icon = { template: "<i />" };
const tabs = [
  { to: "/a", label: "Home", icon, exact: true, activePaths: ["/a/learn"] },
  { to: "/a/lib", label: "Library", icon, activePaths: ["/a/learn/paths"] },
  { to: "/a/admin", label: "Studio", icon },
];

async function bar(at: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:p(.*)*", component: icon }],
  });
  await router.push(at);
  const w = mount(AppMobileTabBar, {
    props: { tabs },
    global: { plugins: [router] },
  });
  const lit = () =>
    w
      .findAll("button")
      .filter((b) => b.attributes("aria-current"))
      .map((b) => b.text());
  return { w, router, lit };
}

describe("AppMobileTabBar", () => {
  it.each([
    ["/a", ["Home"]],
    ["/a/other", []],
    ["/a/learn/x", ["Home"]],
    ["/a/learn/paths/x", ["Library"]],
    ["/a/admin/courses/1", ["Studio"]],
  ])("%s lights %j", async (at, expected) => {
    expect((await bar(at)).lit()).toEqual(expected);
  });

  it("goes back to the tab's root when tapped from a deeper page", async () => {
    const { w, router } = await bar("/a/admin/courses/1");
    await w.findAll("button")[2].trigger("click");
    await router.isReady();
    await expect.poll(() => router.currentRoute.value.path).toBe("/a/admin");
  });
});
