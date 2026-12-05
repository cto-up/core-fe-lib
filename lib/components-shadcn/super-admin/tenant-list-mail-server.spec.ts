// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { h } from "vue";
import { createPinia } from "pinia";
import { createRouter, createMemoryHistory } from "vue-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import TenantListPage from "./TenantListPage.vue";

const tenant = (id: string, mailFrom?: string) => ({
  id,
  tenant_id: id,
  name: id,
  subdomain: id,
  allow_password_sign_up: false,
  mailFrom,
});

describe("which organizations have their own mail server (office#524)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows each one's sender or None, and sorts None first on demand", async () => {
    const list = vi
      .spyOn(DefaultService, "listTenants")
      .mockResolvedValue([
        tenant("acme", "team@acme.test"),
        tenant("bare"),
      ] as never);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/:p(.*)*", component: { render: () => h("p") } }],
    });
    await router.push("/superadmin/tenants");
    const w = mount(TenantListPage, {
      global: {
        plugins: [
          createPinia(),
          router,
          createI18n({
            legacy: false,
            locale: "en-US",
            messages: { "en-US": enUS, fr },
          }),
        ],
      },
    });
    await flushPromises();
    const cells = w
      .findAll('[data-testid="tenant-mail-server"]')
      .map((c) => c.text());
    expect(cells).toEqual(["team@acme.test", "None"]);

    await w.get('[data-testid="tenant-sort-mail-server"]').trigger("click");
    await flushPromises();
    expect(list.mock.lastCall?.[2]).toBe("mail_server");
    expect(w.get('th[aria-sort="ascending"]').text()).toContain("Mail server");
  });
});
