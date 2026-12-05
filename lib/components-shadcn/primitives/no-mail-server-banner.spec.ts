// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { h } from "vue";
import { createRouter, createMemoryHistory } from "vue-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import NoMailServerBanner from "./NoMailServerBanner.vue";

let admin = true;
vi.mock("../../stores/user-store", () => ({
  useUserStore: () => ({ hasPrivilege: () => admin }),
}));

async function shown(
  path: string,
  status: { serverMissing: boolean; notSent: number; since?: string },
  locale = "en-US"
) {
  const ask = vi
    .spyOn(DefaultService, "getOrganizationEmailStatus")
    .mockResolvedValue(status as never);
  ask.mockClear();
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:p(.*)*", component: { render: () => h("p") } }],
  });
  await router.push(path);
  const w = mount(NoMailServerBanner, {
    global: {
      plugins: [
        router,
        createI18n({ legacy: false, locale, messages: { "en-US": enUS, fr } }),
      ],
    },
  });
  await flushPromises();
  return { w, ask, router };
}

describe("an organization without the mail server the platform requires (office#524)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    admin = true;
  });

  it("is told on an admin page, with what did not leave, and where to add one", async () => {
    const { w } = await shown("/admin/users", {
      serverMissing: true,
      notSent: 14,
      since: "2026-12-03T09:00:00Z",
    });
    const banner = w.get('[data-testid="no-mail-server-banner"]');
    expect(banner.text()).toContain("Your organization has no mail server");
    expect(banner.text()).toContain("14 emails not sent since December 3.");
    expect(banner.get("a").attributes("href")).toBe(
      "/admin/organization-email"
    );
    const french = await shown(
      "/admin",
      { serverMissing: true, notSent: 1, since: "2026-12-03T09:00:00Z" },
      "fr"
    );
    expect(french.w.text()).not.toContain("core.");
  });

  it("says nothing with a server, outside admin pages, or to a member", async () => {
    const withServer = await shown("/admin/users", {
      serverMissing: false,
      notSent: 0,
    });
    expect(
      withServer.w.find('[data-testid="no-mail-server-banner"]').exists()
    ).toBe(false);

    const elsewhere = await shown("/chat", { serverMissing: true, notSent: 0 });
    expect(elsewhere.ask).not.toHaveBeenCalled();
    expect(
      elsewhere.w.find('[data-testid="no-mail-server-banner"]').exists()
    ).toBe(false);

    admin = false;
    const member = await shown("/admin/users", {
      serverMissing: true,
      notSent: 0,
    });
    expect(member.ask).not.toHaveBeenCalled();
  });

  it("asks again on each admin page, so it goes once the server is added", async () => {
    const { w, ask, router } = await shown("/admin/users", {
      serverMissing: true,
      notSent: 0,
    });
    ask.mockResolvedValue({ serverMissing: false, notSent: 0 } as never);
    await router.push("/admin/organization-email");
    await flushPromises();
    expect(ask).toHaveBeenCalledTimes(2);
    expect(w.find('[data-testid="no-mail-server-banner"]').exists()).toBe(
      false
    );
  });
});
