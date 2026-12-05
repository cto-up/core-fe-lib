// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { ApiError } from "../../openapi/core/core/ApiError";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import type { OrganizationEmail } from "../../openapi/core/models/OrganizationEmail";
import { useDialog } from "../composables/useDialog";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import OrganizationEmailPage from "./OrganizationEmailPage.vue";

const platform: OrganizationEmail = {
  platformFrom: "noreply@office.example",
  connections: [],
  sentToday: 0,
  accountEmails: false,
  required: false,
};
const server = {
  connectionId: "c1",
  ownedByPage: true,
  readable: true,
  host: "smtp.acme.com",
  port: 587,
  username: "team",
  from: "team@acme.com",
  fromName: "Acme",
};
const waiting: OrganizationEmail = {
  ...platform,
  pending: {
    ...server,
    sentTo: "ana@acme.com",
    expiresAt: "2026-12-05T11:00:00Z",
  },
};
const used: OrganizationEmail = {
  ...platform,
  current: { ...server, since: "2026-12-05T10:00:00Z" },
};

const refusal = (body: Record<string, unknown>, status = 422) =>
  new ApiError(
    { method: "PUT", url: "/api/v1/organization-email" } as never,
    { url: "", ok: false, status, statusText: "", body } as never,
    "refused"
  );

async function page(state: OrganizationEmail, locale = "en-US") {
  vi.spyOn(DefaultService, "getOrganizationEmail").mockResolvedValue(
    state as never
  );
  const w = mount(OrganizationEmailPage, {
    attachTo: document.body,
    global: {
      plugins: [
        createPinia(),
        createI18n({
          legacy: false,
          locale,
          messages: { "en-US": enUS, fr },
        }),
      ],
    },
  });
  await flushPromises();
  return w;
}
type Page = Awaited<ReturnType<typeof page>>;
const at = (w: Page, name: string) =>
  w.get(`[data-testid="organization-email-${name}"]`);
async function fill(w: Page, values: Record<string, string>) {
  for (const [name, value] of Object.entries(values))
    await at(w, name).setValue(value);
}
const submit = async (w: Page) => {
  await at(w, "test").trigger("submit");
  await flushPromises();
};

describe("the address an organization's email leaves from", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("goes from the platform's address to the organization's in one page", async () => {
    const put = vi
      .spyOn(DefaultService, "updateOrganizationEmail")
      .mockResolvedValue(waiting as never);
    const confirm = vi
      .spyOn(DefaultService, "confirmOrganizationEmail")
      .mockResolvedValue(used as never);
    const w = await page(platform);
    expect(w.text()).toContain("Email leaves from noreply@office.example");
    expect(w.text()).toContain("Password and sign-in emails always leave");
    expect(w.findAll('input[type="radio"]')).toHaveLength(0);

    await fill(w, {
      host: "smtp.acme.com",
      username: "team",
      password: "secret",
      from: "team@acme.com",
      fromName: "Acme",
    });
    await submit(w);
    expect(put).toHaveBeenCalledWith({
      smtp: {
        host: "smtp.acme.com",
        port: 587,
        username: "team",
        password: "secret",
        from: "team@acme.com",
        fromName: "Acme",
      },
    });
    expect(w.text()).toContain("We wrote to ana@acme.com");
    expect(document.activeElement?.id).toBe("organization-email-code");

    await at(w, "code").setValue("482913");
    await at(w, "code").trigger("submit");
    await flushPromises();
    expect(confirm).toHaveBeenCalledWith({ code: "482913" });
    expect(w.text()).toContain(
      "Email leaves from team@acme.com since December 5, 2026"
    );
    w.unmount();
  });

  it("still asks for the code after a reload, and for a wrong one says what is left", async () => {
    vi.spyOn(DefaultService, "confirmOrganizationEmail").mockRejectedValue(
      refusal({ error: "x", code: "code_wrong", attemptsLeft: 4 })
    );
    const w = await page(waiting);
    await at(w, "code").setValue("000000");
    await at(w, "code").trigger("submit");
    await flushPromises();
    expect(w.text()).toContain("4 attempts left");
    w.unmount();
  });

  it.each([
    ["auth", "password", "refused the user name or the password"],
    ["dial", "host", "cannot be reached"],
    ["tls", "port", "no secure connection"],
    ["sender_rejected", "from", "does not let this user name"],
  ])(
    "puts %s beside %s, and keeps what was typed",
    async (code, field, words) => {
      vi.spyOn(DefaultService, "updateOrganizationEmail").mockRejectedValue(
        refusal({ error: "x", code, answer: "535 5.7.8 no" })
      );
      const w = await page(platform);
      await fill(w, { host: "smtp.acme.com", password: "wrong" });
      await submit(w);
      const help = w.get(`#organization-email-${field}-help`);
      expect(help.attributes("role")).toBe("alert");
      expect(help.text()).toContain(words);
      expect(help.text()).toContain("535 5.7.8 no");
      expect((at(w, "password").element as HTMLInputElement).value).toBe(
        "wrong"
      );
      expect(document.activeElement?.id).toBe(`organization-email-${field}`);
      w.unmount();
    }
  );

  it("sends again with the stored password, and shows a refusal on the form", async () => {
    const put = vi
      .spyOn(DefaultService, "updateOrganizationEmail")
      .mockRejectedValue(refusal({ error: "x", code: "too_many_tests" }, 429));
    const w = await page(waiting);
    await at(w, "again").trigger("click");
    await flushPromises();
    expect(put.mock.calls[0][0].smtp?.password).toBeUndefined();
    expect(w.text()).toContain("Five tests were sent in the last hour");
    expect((at(w, "host").element as HTMLInputElement).value).toBe(
      "smtp.acme.com"
    );
    w.unmount();
  });

  it("never fills in the password, and says when the stored one is kept", async () => {
    const w = await page(used);
    expect((at(w, "password").element as HTMLInputElement).value).toBe("");
    expect(w.text()).toContain("Leave empty to keep the current one");
    await at(w, "host").setValue("smtp.other.com");
    expect(w.text()).not.toContain("Leave empty to keep the current one");
    w.unmount();
  });

  it("says since when the server refuses, why, and how many emails stayed", async () => {
    const health = {
      failing: true,
      since: "2026-12-05T14:05:00Z",
      lastError: "auth",
      lastAnswer: "535 bad credentials",
      notSent: 3,
    };
    const w = await page({ ...used, health });
    const said = at(w, "failing").text();
    expect(said).toMatch(/^Not sending since December 5, 2026 at .*:/);
    expect(said).toContain("The server refused the user name or the password.");
    expect(said).toContain("535 bad credentials");
    expect(said).toContain("3 emails did not leave.");
    w.unmount();

    const well = await page({ ...used, health: { ...health, failing: false } });
    expect(
      well.find('[data-testid="organization-email-failing"]').exists()
    ).toBe(false);
    well.unmount();
  });

  it("warns beside the sender when the domain does not say who sends for it", async () => {
    const w = await page({
      ...used,
      dns: { domain: "acme.com", spf: false, dmarc: true },
    });
    expect(at(w, "dns").text()).toContain("acme.com does not publish SPF:");
    w.unmount();
  });

  it("offers the accounts the organization has, only when there are some", async () => {
    const put = vi
      .spyOn(DefaultService, "updateOrganizationEmail")
      .mockRejectedValue(refusal({ error: "x", code: "auth" }));
    const w = await page({
      ...platform,
      connections: [{ id: "c9", name: "Newsletter", from: "news@acme.com" }],
    });
    await w.get('input[value="c9"]').setValue();
    expect(w.find('[data-testid="organization-email-host"]').exists()).toBe(
      false
    );
    await submit(w);
    expect(put).toHaveBeenCalledWith({ connectionId: "c9" });
    expect(w.get("fieldset").text()).toContain("refused the user name");
    w.unmount();
  });

  it("limits a day's emails, and warns from 80%", async () => {
    const put = vi
      .spyOn(DefaultService, "updateOrganizationEmail")
      .mockResolvedValue({ ...used, dailyMax: 500, sentToday: 400 } as never);
    const w = await page({ ...used, sentToday: 399 });
    const today = () => at(w, "sent-today");
    expect(today().text()).toBe("399 emails sent today.");
    expect(today().find("svg").exists()).toBe(false);

    await at(w, "daily-max").setValue("many");
    await at(w, "daily-max").trigger("submit");
    expect(put).not.toHaveBeenCalled();
    expect(w.text()).toContain("Give a number of emails");

    await at(w, "daily-max").setValue("500");
    await at(w, "daily-max").trigger("submit");
    await flushPromises();
    expect(put).toHaveBeenCalledWith({ dailyMax: 500 });
    expect(today().text()).toBe("400 of 500 emails sent today.");
    expect(today().find("svg").exists()).toBe(true);

    await at(w, "daily-max").setValue("");
    await at(w, "daily-max").trigger("submit");
    await flushPromises();
    expect(put).toHaveBeenLastCalledWith({ dailyMax: 0 });
    w.unmount();
  });

  it("goes back to the platform's address only once confirmed", async () => {
    const del = vi
      .spyOn(DefaultService, "deleteOrganizationEmail")
      .mockResolvedValue(undefined as never);
    const w = await page(used);
    await at(w, "reset").trigger("click");
    useDialog().cancel();
    await flushPromises();
    expect(del).not.toHaveBeenCalled();
    await at(w, "reset").trigger("click");
    useDialog().confirm();
    await flushPromises();
    expect(del).toHaveBeenCalled();
    w.unmount();
  });

  it("says where replies go when nobody signed the email", async () => {
    const w = await page(used);
    expect(w.get("#organization-email-reply-to-help").text()).toBe(
      "Emails a person sends get replies to that person. Others: to this address or, if empty, to team@acme.com."
    );
    w.unmount();
  });

  it("tells a caller who is not the organization's administrator, rather than to reload", async () => {
    vi.spyOn(DefaultService, "getOrganizationEmail").mockRejectedValue(
      refusal(
        { message: "an administrator of the organization is required" },
        403
      )
    );
    const w = mount(OrganizationEmailPage, {
      global: {
        plugins: [
          createPinia(),
          createI18n({
            legacy: false,
            locale: "en-US",
            messages: { "en-US": enUS, fr },
          }),
        ],
      },
    });
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toBe(
      enUS.core.organizationEmail.forbidden
    );
    w.unmount();
  });

  it("sends members' account emails by the server when ticked, and says what it costs (office#523)", async () => {
    const put = vi
      .spyOn(DefaultService, "updateOrganizationEmail")
      .mockResolvedValue({ ...used, accountEmails: true } as never);
    const w = await page(used);
    expect(at(w, "sender").text()).toContain(
      "Password and sign-in emails always leave"
    );
    expect(w.get("#organization-email-account-emails-help").text()).toContain(
      "whatever their address's domain"
    );
    await at(w, "account-emails").trigger("click");
    await flushPromises();
    expect(put).toHaveBeenCalledWith({ accountEmails: true });
    expect(at(w, "account-emails").attributes("data-state")).toBe("checked");
    expect(at(w, "sender").text()).toContain(
      "Password and sign-in emails of your members leave by your server"
    );
    w.unmount();

    const failing = await page({
      ...used,
      accountEmails: true,
      health: { failing: true, lastError: "auth", notSent: 1 },
    });
    expect(at(failing, "failing").text()).toContain(
      "your members cannot reset their password"
    );
    failing.unmount();
  });

  it("is ticked and cannot be changed when the platform requires the server", async () => {
    const w = await page({ ...used, required: true });
    expect(at(w, "account-emails").attributes("data-state")).toBe("checked");
    expect(at(w, "account-emails").attributes("disabled")).toBeDefined();
    expect(w.get("#organization-email-account-emails-help").text()).toBe(
      "Required by the platform."
    );
    w.unmount();
  });

  it("has every sentence in French too", async () => {
    expect(Object.keys(fr.core.organizationEmail.refusals)).toEqual(
      Object.keys(enUS.core.organizationEmail.refusals)
    );
    const w = await page(used, "fr");
    expect(w.text()).not.toContain("core.organizationEmail");
    w.unmount();
  });
});
