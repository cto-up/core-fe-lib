import { afterEach, describe, it, expect } from "vitest";
import {
  buildWebAuthnVerifyUrl,
  buildWebAuthnRegisterUrl,
  webAuthnSetupUrl,
} from "./auth-domain";
import { configureKratos } from "./kratos-config";

function at(url: string) {
  (
    globalThis as unknown as { happyDOM: { setURL(u: string): void } }
  ).happyDOM.setURL(url);
}

describe("the WebAuthn URLs on the auth host", () => {
  it("verify from an /admin page targets the auth host's /verify/webauthn", () => {
    at("https://acme.tessellion.fr/admin/secrets");
    expect(buildWebAuthnVerifyUrl()).toBe(
      "https://auth.tessellion.fr/verify/webauthn?return_to=" +
        encodeURIComponent("https://acme.tessellion.fr/admin/secrets")
    );
  });

  it("register from an /admin page targets the auth host's /register/webauthn", () => {
    at("https://acme.tessellion.fr/admin/tenant-profile");
    expect(buildWebAuthnRegisterUrl()).toMatch(
      /^https:\/\/auth\.tessellion\.fr\/register\/webauthn\?return_to=/
    );
  });

  it("popup mode is flagged", () => {
    at("https://acme.tessellion.fr/agents");
    expect(buildWebAuthnVerifyUrl(undefined, "popup")).toMatch(
      /^https:\/\/auth\.tessellion\.fr\/verify\/webauthn\?return_to=.*&mode=popup$/
    );
  });
});

describe("where a security key is set up", () => {
  afterEach(() => configureKratos({ publicUrl: "/kratos" }));

  it("is the auth host's register page in a browser", () => {
    configureKratos({ publicUrl: "/kratos" });
    at("https://acme.tessellion.fr/user/me/security");
    expect(webAuthnSetupUrl("id-a")).toBe(
      "https://auth.tessellion.fr/register/webauthn?return_to=" +
        encodeURIComponent("https://acme.tessellion.fr/user/me/security")
    );
  });

  it("names the app's account, since the phone's browser may hold another", () => {
    configureKratos({
      publicUrl: "/kratos-native",
      securitySettingsUrl: () => "https://acme.tessellion.fr/user/me/security",
    });
    expect(webAuthnSetupUrl("id-a")).toBe(
      "https://acme.tessellion.fr/user/me/security?account=id-a"
    );
  });

  it("is the page the native app names, never auth.localhost", () => {
    configureKratos({
      publicUrl: "/kratos-native",
      securitySettingsUrl: () => "https://acme.tessellion.fr/user/me/security",
    });
    at("https://localhost/user/me/security");
    expect(webAuthnSetupUrl()).toBe(
      "https://acme.tessellion.fr/user/me/security"
    );
  });
});
