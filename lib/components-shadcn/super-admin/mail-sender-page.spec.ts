// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import { MailSender } from "../../openapi/core/models/MailSender";
import { emailNotSent } from "../composables/emailLabels";
import { useDialog } from "../composables/useDialog";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import MailSenderPage from "./MailSenderPage.vue";

const open: MailSender = {
  stopped: false,
  sent7d: 1000,
  bounced7d: 12,
  complained7d: 0,
  byKind: [
    {
      id: "core.tenant_invitation",
      name: "",
      sent: 1000,
      bounced: 12,
      complained: 0,
    },
  ],
  byTenant: [
    { id: "", name: "", sent: 400, bounced: 0, complained: 0 },
    { id: "acme", name: "Acme", sent: 600, bounced: 12, complained: 0 },
  ],
};
const stopped: MailSender = {
  ...open,
  stopped: true,
  stoppedAt: "2026-12-04T10:00:00Z",
  stoppedReason: MailSender.stoppedReason.BOUNCES,
};

const i18n = (locale = "en-US") =>
  createI18n({ legacy: false, locale, messages: { "en-US": enUS, fr } });

async function page(state: MailSender) {
  vi.spyOn(DefaultService, "getMailSender").mockResolvedValue(state as never);
  const w = mount(MailSenderPage, {
    global: { plugins: [createPinia(), i18n()] },
  });
  await flushPromises();
  return w;
}

describe("the platform's email sender", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the rate beside its limit, by kind and by organization", async () => {
    const w = await page(open);
    expect(w.text()).toContain("Email leaves normally");
    expect(w.text()).toContain("1.2%, stops above 1.5%");
    expect(w.text()).toContain("Invitation");
    expect(w.text()).toContain("Acme");
    expect(w.text()).toContain("No organization");
  });

  it("says why it stopped, and opens again only once confirmed", async () => {
    const update = vi
      .spyOn(DefaultService, "updateMailSender")
      .mockResolvedValue(open as never);
    const w = await page(stopped);
    expect(w.text()).toContain("too many bounces");
    const { cancel, confirm } = useDialog();

    await w.get('[data-testid="mail-sender-toggle"]').trigger("click");
    cancel();
    await flushPromises();
    expect(update).not.toHaveBeenCalled();

    await w.get('[data-testid="mail-sender-toggle"]').trigger("click");
    confirm();
    await flushPromises();
    expect(update).toHaveBeenCalledWith({ stopped: false });
    expect(w.text()).toContain("Email leaves normally");
  });

  it("says when the figures cannot be loaded", async () => {
    vi.spyOn(DefaultService, "getMailSender").mockRejectedValue(new Error());
    const w = mount(MailSenderPage, {
      global: { plugins: [createPinia(), i18n()] },
    });
    await flushPromises();
    expect(w.get('[role="alert"]').text()).toContain("could not be loaded");
  });
});

describe("a person added whose email did not leave", () => {
  const t = i18n().global.t as never;
  it.each([
    [{ email_sent: true }, null],
    [{ id: "silent" }, null],
    [
      { email_sent: false, email_code: "sender_stopped" },
      "our email is stopped",
    ],
    [
      {
        email_sent: false,
        email_code: "address_bounced",
        email_since: "2026-12-05T10:00:00Z",
      },
      "bounced on December 5, 2026",
    ],
    [{ email_sent: false, email_error: "dial tcp" }, "did not leave"],
  ])("%j", (result, expected) => {
    const said = emailNotSent(result, t, "en-US");
    if (expected === null) expect(said).toBeNull();
    else expect(said).toContain(expected);
  });
});
