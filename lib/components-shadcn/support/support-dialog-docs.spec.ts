// @vitest-environment happy-dom
import { mount, flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import SupportDialog from "./SupportDialog.vue";

vi.mock("vue-i18n", () => ({ useI18n: () => ({ t: (k: string) => k }) }));

async function open(props: Record<string, unknown> = {}) {
  const wrapper = mount(SupportDialog, {
    props: {
      open: true,
      config: { contactEmail: "contact@office.test" },
      ...props,
    },
    attachTo: document.body,
  });
  await flushPromises();
  return wrapper;
}
const link = () =>
  document.body.querySelector<HTMLAnchorElement>(
    '[data-test="support-docs-link"]'
  );

describe("SupportDialog docsUrl", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("points to the documentation in a new tab, and stays open", async () => {
    const wrapper = await open({ docsUrl: "https://docs.office.test/" });
    expect(link()!.getAttribute("href")).toBe("https://docs.office.test/");
    expect(link()!.target).toBe("_blank");
    expect(link()!.rel).toBe("noopener");
    expect(link()!.textContent).toContain("support.docsFirst");
    expect(link()!.textContent).toContain("layout.opensInNewTab");
    link()!.addEventListener("click", (e) => e.preventDefault());
    link()!.click();
    await flushPromises();
    expect(wrapper.emitted("update:open")).toBeUndefined();
    wrapper.unmount();
  });

  it("has no link without docsUrl", async () => {
    const wrapper = await open();
    expect(document.body.textContent).toContain("support.title");
    expect(link()).toBeNull();
    wrapper.unmount();
  });
});
