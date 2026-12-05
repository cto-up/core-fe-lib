// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import NotEmailed from "./NotEmailed.vue";

async function shown(canSend: boolean | Error, locale = "en-US") {
  const ask = vi.spyOn(DefaultService, "canSendOrganizationEmail");
  if (canSend instanceof Error) ask.mockRejectedValue(canSend);
  else ask.mockResolvedValue({ canSend } as never);
  const w = mount(NotEmailed, {
    props: { kind: "office.meeting_invitation" },
    global: {
      plugins: [
        createI18n({ legacy: false, locale, messages: { "en-US": enUS, fr } }),
      ],
    },
  });
  await flushPromises();
  expect(ask).toHaveBeenCalledWith("office.meeting_invitation");
  return w;
}

describe("where a person sends, without a mail server (office#522)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("says nothing will be emailed", async () => {
    const w = await shown(false);
    expect(w.get('[data-testid="not-emailed"]').text()).toBe(
      "Not emailed: your organization has no mail server."
    );
    expect((await shown(false, "fr")).text()).not.toContain("core.");
  });

  it("says nothing when it would leave, or when it cannot tell", async () => {
    expect(
      (await shown(true)).find('[data-testid="not-emailed"]').exists()
    ).toBe(false);
    expect(
      (await shown(new Error("offline")))
        .find('[data-testid="not-emailed"]')
        .exists()
    ).toBe(false);
  });
});
