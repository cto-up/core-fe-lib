import { beforeEach, describe, expect, it, vi } from "vitest";

const initAal2UpgradeFlow = vi.fn();
vi.mock("./kratos-service", () => ({
  kratosService: {
    getSession: () =>
      Promise.resolve({ identity: { id: "u1", traits: { email: "a@b.c" } } }),
    initAal2UpgradeFlow: () => initAal2UpgradeFlow(),
  },
}));

import { Aal2Manager, type Aal2VerificationState } from "./aal2-manager";

const csrf = { attributes: { name: "csrf_token", value: "csrf" } };
const challenge = {
  attributes: { name: "webauthn_login_trigger", value: '{"publicKey":{}}' },
};

// Kratos leaves the WebAuthn node out of the API flow a native app uses.
const browserFlow = { id: "f", ui: { nodes: [csrf, challenge] } };
const appFlow = { id: "f", ui: { nodes: [csrf] } };

async function offered(
  flow: unknown,
  enabled: { totp?: boolean; webauthn?: boolean; recovery?: boolean }
) {
  initAal2UpgradeFlow.mockResolvedValue(flow);
  let state = {
    availableMethods: [],
    selectedMethod: null,
  } as unknown as Aal2VerificationState;
  const manager = new Aal2Manager({
    getState: () => state,
    setState: (u) => {
      state = { ...state, ...u };
    },
  });
  await manager.initializeFlow(() =>
    Promise.resolve({
      totp_enabled: Boolean(enabled.totp),
      webauthn_enabled: Boolean(enabled.webauthn),
      recovery_codes_set: Boolean(enabled.recovery),
    })
  );
  return { manager, state: () => state };
}

describe("the second factors a verification offers", () => {
  beforeEach(() => initAal2UpgradeFlow.mockReset());

  it("offers the security key when the flow carries its challenge", async () => {
    const { state } = await offered(browserFlow, { webauthn: true });
    expect(state().availableMethods).toEqual(["webauthn"]);
    expect(state().selectedMethod).toBe("webauthn");
    expect(state().securityKeyUnusable).toBeFalsy();
  });

  it("leaves the security key out when the flow has no challenge for it", async () => {
    const { state } = await offered(appFlow, {
      totp: true,
      webauthn: true,
      recovery: true,
    });
    expect(state().availableMethods).toEqual(["totp", "lookup_secret"]);
    expect(state().securityKeyUnusable).toBeFalsy();
  });

  it("selects the recovery code for a key owner without an authenticator app", async () => {
    const { state } = await offered(appFlow, {
      webauthn: true,
      recovery: true,
    });
    expect(state().selectedMethod).toBe("lookup_secret");
  });

  it("says so when the key is the only method and cannot be used", async () => {
    const { manager, state } = await offered(appFlow, { webauthn: true });
    expect(state().availableMethods).toEqual([]);
    expect(state().securityKeyUnusable).toBe(true);
    expect(state().noMfaRegistered).toBeFalsy();

    manager.resolveVerification(false);
    expect(state().securityKeyUnusable).toBe(false);
  });
});
