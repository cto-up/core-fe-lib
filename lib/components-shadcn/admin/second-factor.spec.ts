// @vitest-environment happy-dom
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { afterEach, describe, expect, it, vi } from "vitest";
import MemberSecondFactorDialog from "./MemberSecondFactorDialog.vue";
import SecondFactorCoverage from "./SecondFactorCoverage.vue";
import { DefaultService } from "../../openapi/core";
import enUS from "../i18n/en-US";

const plugins = [
  createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": enUS },
  }),
];
let wrapper: VueWrapper | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
});

describe("how many people a second-factor setting stops", () => {
  async function shown(setting: string, without: number) {
    vi.spyOn(DefaultService, "getSecondFactorCoverage").mockResolvedValue({
      members: 9,
      members_without: without,
      administrators: 2,
      administrators_without: 0,
    });
    wrapper = mount(SecondFactorCoverage, {
      props: { setting },
      global: { plugins },
    });
    await flushPromises();
    return wrapper.text();
  }

  it("counts the members, or the administrators only", async () => {
    expect(await shown("auth.mfa.required", 7)).toContain(
      "7 members have no second factor."
    );
    wrapper?.unmount();
    expect(await shown("auth.mfa.required", 1)).toContain(
      "1 member has no second factor."
    );
    wrapper?.unmount();
    expect(await shown("auth.mfa.required_for_admins", 7)).toContain(
      "Every administrator has a second factor."
    );
  });
});

describe("resetting a member's second factor", () => {
  async function confirm(props: Record<string, unknown> = {}) {
    wrapper = mount(MemberSecondFactorDialog as never, {
      attachTo: document.body,
      props: { open: true, member: { id: "u-ada", name: "Ada" }, ...props },
      global: { plugins },
    });
    await flushPromises();
    document
      .querySelector<HTMLButtonElement>(
        "[data-testid=member-second-factor-confirm]"
      )!
      .click();
    await flushPromises();
    return wrapper!;
  }

  it("asks the organization's door, or the platform's for a named one", async () => {
    const mine = vi
      .spyOn(DefaultService, "resetMemberSecondFactor")
      .mockResolvedValue(undefined as never);
    const platform = vi
      .spyOn(DefaultService, "resetMemberSecondFactorFromSuperAdmin")
      .mockResolvedValue(undefined as never);
    expect((await confirm()).emitted("reset")).toHaveLength(1);
    expect(mine).toHaveBeenCalledWith("u-ada");
    wrapper?.unmount();
    await confirm({ tenantId: "t1" });
    expect(platform).toHaveBeenCalledWith("t1", "u-ada");
  });

  it("stays open and says why, when refused", async () => {
    vi.spyOn(DefaultService, "resetMemberSecondFactor").mockRejectedValue({
      status: 409,
      body: { reason: "member_of_other_tenants" },
    });
    expect((await confirm()).emitted("reset")).toBeUndefined();
    expect(document.body.textContent).toContain(
      "Ada also belongs to another organization"
    );
  });
});
