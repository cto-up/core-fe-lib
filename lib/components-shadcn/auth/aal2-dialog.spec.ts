import { mount } from "@vue/test-utils";
import { reactive } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = reactive<Record<string, unknown>>({});
const cancel = vi.fn();
vi.mock("../../authentication/vue", () => ({
  useAal2: () => ({
    aal2State: state,
    cancelAal2Verification: cancel,
    submitTotpVerification: vi.fn(),
    submitLookupVerification: vi.fn(),
    submitWebAuthnPopupVerification: vi.fn(),
    validateTotpInput: vi.fn(),
    validateLookupInput: vi.fn(),
    switchToMethod: vi.fn(),
  }),
  submitWebAuthnVerification: vi.fn(),
  useKratosAuth: () => ({ signMeOut: vi.fn() }),
}));
const push = vi.fn();
vi.mock("vue-router", () => ({
  useRoute: () => ({ fullPath: "/office/teams?x=1" }),
  useRouter: () => ({ push }),
}));
vi.mock("vue-i18n", () => ({ useI18n: () => ({ t: (k: string) => k }) }));

import Dialog from "./Aal2VerificationDialog.vue";

function open(availableMethods: string[], securityKeyUnusable: boolean) {
  Object.assign(state, {
    show: true,
    availableMethods,
    selectedMethod: availableMethods[0] ?? null,
    securityKeyUnusable,
    totpCode: "",
    lookupCode: "",
  });
  return mount(Dialog, { attachTo: document.body });
}

let wrapper: ReturnType<typeof open>;
afterEach(() => wrapper.unmount());

describe("the second-factor dialog", () => {
  it("only explains, when the security key cannot be used here", async () => {
    wrapper = open([], true);
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        "mfa.aal2.securityKeyUnusable"
      )
    );
    const buttons = [...document.querySelectorAll("button")];
    expect(buttons.map((b) => b.textContent?.trim())).toEqual([
      "actions.cancel",
    ]);
    buttons[0].click();
    expect(cancel).toHaveBeenCalled();
  });

  it("offers the methods that work, without the key", async () => {
    wrapper = open(["totp", "lookup_secret"], false);
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain("mfa.methods.recoveryCode")
    );
    expect(document.body.textContent).toContain("mfa.methods.authenticator");
    expect(document.body.textContent).not.toContain("mfa.methods.securityKey");
    expect(document.body.textContent).not.toContain("securityKeyUnusable");
  });

  it("brings who must add one to the Security page, and back", async () => {
    wrapper = open([], false);
    Object.assign(state, { noMfaRegistered: true, mfaRequired: true });
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(
        "mfa.aal2.requiredByOrganization"
      )
    );
    const go = [...document.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "mfa.aal2.goToSecuritySettings"
    )!;
    cancel.mockClear();
    push.mockImplementation(() => expect(cancel).toHaveBeenCalledTimes(1));
    go.click();
    // Closed again: a call refused during the navigation reopens it.
    await vi.waitFor(() => expect(cancel).toHaveBeenCalledTimes(2));
    await vi.waitFor(() =>
      expect(push).toHaveBeenCalledWith({
        name: "security-settings",
        query: { from: "/office/teams?x=1" },
      })
    );
    Object.assign(state, { noMfaRegistered: false, mfaRequired: false });
  });
});
