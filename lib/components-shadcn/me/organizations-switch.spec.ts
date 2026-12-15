// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createI18n } from "vue-i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OrganizationsPage from "./OrganizationsPage.vue";
import { MeService } from "../../openapi/core/services/MeService";
import { TenantMembership } from "../../openapi/core/models/TenantMembership";
import enUS from "../i18n/en-US";

const member = (
  subdomain: string,
  name: string,
  status = TenantMembership.status.ACTIVE
): TenantMembership =>
  ({
    id: `m-${subdomain}`,
    tenant_id: `t-${subdomain}`,
    tenant_name: name,
    subdomain,
    status,
    roles: ["USER"],
  }) as TenantMembership;

const realLocation = window.location;
let location: {
  host: string;
  protocol: string;
  port: string;
  search: string;
  href: string;
};

function at(host: string, port = "") {
  location = {
    host: port ? `${host}:${port}` : host,
    protocol: "https:",
    port,
    search: "",
    href: `https://${host}/user/me/organizations`,
  };
  Object.defineProperty(window, "location", {
    value: location,
    configurable: true,
  });
  Object.defineProperty(globalThis, "location", {
    value: location,
    configurable: true,
  });
}

async function render(
  tenants: TenantMembership[],
  props: Record<string, unknown> = {}
) {
  vi.spyOn(MeService, "listMyTenants").mockResolvedValue(tenants as never);
  vi.spyOn(MeService, "getMyAccountDeletion").mockResolvedValue({
    status: "none",
  } as never);
  const w = mount(OrganizationsPage, {
    props,
    attachTo: document.body,
    global: {
      plugins: [
        createI18n({
          legacy: false,
          locale: "en-US",
          messages: { "en-US": enUS },
        }),
      ],
    },
  });
  await flushPromises();
  return w;
}

const row = (w: Awaited<ReturnType<typeof render>>, subdomain: string) =>
  w.get(`[data-test="organization-${subdomain}"]`);

describe("OrganizationsPage Switch to", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    at("ctoup.example.com");
  });
  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "location", {
      value: realLocation,
      configurable: true,
    });
    Object.defineProperty(globalThis, "location", {
      value: realLocation,
      configurable: true,
    });
    document.body.innerHTML = "";
  });

  it("marks the host's organization Current and offers Switch to on the others", async () => {
    const w = await render([
      member("ctoup", "CTOUP"),
      member("tessellion", "Tessellion"),
    ]);
    const here = row(w, "ctoup");
    expect(here.get('[data-test="organization-current"]').text()).toBe(
      "Current"
    );
    expect(here.find('[data-test="organization-switch"]').exists()).toBe(false);

    const other = row(w, "tessellion");
    expect(other.find('[data-test="organization-current"]').exists()).toBe(
      false
    );
    const sw = other.get('[data-test="organization-switch"]');
    expect(sw.text()).toBe("Switch to");
    expect(sw.attributes("aria-label")).toBe("Switch to Tessellion");
    expect(other.get('[data-test="organization-leave"]').text()).toBe("Leave");
  });

  it("opens the other organization's host, port kept", async () => {
    at("ctoup.example.com", "5173");
    const w = await render([
      member("ctoup", "CTOUP"),
      member("tessellion", "Tessellion"),
    ]);
    await row(w, "tessellion")
      .get('[data-test="organization-switch"]')
      .trigger("click");
    expect(location.href).toBe("https://tessellion.example.com:5173/");
  });

  it("offers no Switch to on a membership that is not active", async () => {
    const w = await render([
      member("ctoup", "CTOUP"),
      member("old", "Old", TenantMembership.status.INACTIVE),
      member("asked", "Asked", TenantMembership.status.PENDING),
    ]);
    expect(
      row(w, "old").find('[data-test="organization-switch"]').exists()
    ).toBe(false);
    expect(
      row(w, "asked").find('[data-test="organization-switch"]').exists()
    ).toBe(false);
  });

  it("lets the app say which one is current and how to switch", async () => {
    const switchTo = vi.fn();
    const w = await render(
      [member("ctoup", "CTOUP"), member("antonio", "Antonio")],
      {
        switchTo,
        isCurrent: (m: TenantMembership) => m.subdomain === "antonio",
      }
    );
    expect(
      row(w, "antonio").find('[data-test="organization-current"]').exists()
    ).toBe(true);
    await row(w, "ctoup")
      .get('[data-test="organization-switch"]')
      .trigger("click");
    expect(switchTo).toHaveBeenCalledWith(
      expect.objectContaining({ subdomain: "ctoup" })
    );
    expect(location.href).toBe(
      "https://ctoup.example.com/user/me/organizations"
    );
  });
});
