// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import type { EmailDelivery } from "../../openapi/core/models/EmailDelivery";
import enUS from "../i18n/en-US";
import EmailActivityPage from "./EmailActivityPage.vue";

const row = (over: Partial<EmailDelivery>) =>
  ({
    id: "d1",
    createdAt: "2026-12-06T09:00:00Z",
    kind: "lms.reminder",
    account: "system",
    recipientMasked: "l***@acme.example",
    recipientRole: "to",
    status: "suppressed",
    ...over,
  }) as EmailDelivery;

async function opened(r: EmailDelivery) {
  const list = vi
    .spyOn(DefaultService, "listEmailDeliveries")
    .mockResolvedValue([r] as never);
  const w = mount(EmailActivityPage, {
    attachTo: document.body,
    global: {
      plugins: [
        createPinia(),
        createI18n({
          legacy: false,
          locale: "en-US",
          messages: { "en-US": enUS },
        }),
      ],
    },
  });
  await flushPromises();
  await w.get('[data-testid="email-activity-row"]').trigger("click");
  await flushPromises();
  return { w, list, sheet: () => document.body.textContent ?? "" };
}
const button = () =>
  document.querySelector<HTMLButtonElement>(
    '[data-testid="email-activity-write-again"]'
  );

describe("an email that was not sent (office#505)", () => {
  beforeEach(() => {
    vi.spyOn(DefaultService, "getOrganizationEmail").mockRejectedValue(
      new Error("offline")
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("says since when the address bounces, and can be written to again", async () => {
    const again = vi
      .spyOn(DefaultService, "writeAgainToEmailAddress")
      .mockResolvedValue(undefined as never);
    const { list, sheet, w } = await opened(
      row({
        errorClass: "bounced",
        suppressedSince: "2026-12-05T09:00:00Z",
        addressBounced: true,
      })
    );
    expect(sheet()).toContain("this address bounced on December 5, 2026");
    button()!.click();
    await flushPromises();
    expect(again).toHaveBeenCalledWith("d1");
    expect(list).toHaveBeenCalledTimes(2);
    w.unmount();
  });

  it("offers nothing to lift a spam report", async () => {
    const { sheet, w } = await opened(
      row({
        errorClass: "complained",
        suppressedSince: "2026-12-05T09:00:00Z",
        addressBounced: false,
      })
    );
    expect(sheet()).toContain("reported our email as spam on December 5, 2026");
    expect(button()).toBeNull();
    w.unmount();
  });
});

describe("who sent an email (office#499)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("names the sender of each row, and shows one sender's only", async () => {
    vi.spyOn(DefaultService, "getOrganizationEmail").mockResolvedValue({
      platformFrom: "noreply@office.example",
      senders: [{ scope: "", connectionId: "c1", from: "team@acme.example" }],
      connections: [
        { id: "c2", name: "Newsletter", from: "news@acme.example" },
      ],
    } as never);
    const { list, w } = await opened(
      row({ account: "c1", status: "accepted" })
    );
    expect(w.get('[data-testid="email-activity-row"]').text()).toContain(
      "team@acme.example"
    );
    const select = w
      .findAllComponents({ name: "SelectRoot" })
      .find((s) => s.find('[data-testid="email-activity-sender"]').exists())!;
    select.vm.$emit("update:modelValue", "c1");
    await flushPromises();
    expect(list.mock.lastCall![5]).toBe("c1");
    w.unmount();
  });
});
