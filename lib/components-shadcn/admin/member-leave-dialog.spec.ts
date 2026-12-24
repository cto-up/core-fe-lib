// @vitest-environment happy-dom
import { mount, flushPromises, type VueWrapper } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { afterEach, describe, expect, it, vi } from "vitest";
import MemberLeaveDialog from "./MemberLeaveDialog.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";

let wrapper: VueWrapper | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
});

async function textWith(locale: string, impacts: unknown[]) {
  vi.spyOn(DefaultService, "getMemberLeavePreview").mockResolvedValue({
    impacts,
  } as never);
  wrapper = mount(MemberLeaveDialog as never, {
    attachTo: document.body,
    props: { open: false, member: { id: "u-jean", name: "Jean" } },
    global: {
      plugins: [
        createI18n({ legacy: false, locale, messages: { "en-US": enUS, fr } }),
      ],
    },
  });
  await wrapper.setProps({ open: true });
  await flushPromises();
  return document.body.textContent;
}

describe("MemberLeaveDialog", () => {
  const keys = { key: "core.apiKeys", severity: "info", count: 2 };

  it("says how many API keys will stop", async () => {
    expect(await textWith("en-US", [keys])).toContain(
      "2 API key(s) stop working"
    );
  });

  it("says it in French", async () => {
    expect(await textWith("fr", [keys])).toContain(
      "2 clé(s) API cessent de fonctionner"
    );
  });

  it("says nothing of keys when there is none", async () => {
    expect(await textWith("en-US", [])).not.toContain("API key");
  });
});
