/**
 * Helper functions for building auth subdomain URLs
 */

import { getKratosConfig } from "./kratos-config";

/**
 * Get the auth subdomain URL for the current environment
 */
export function getAuthOrigin(): string {
  const url = new URL(globalThis.location.href);
  const hostParts = url.hostname.split(".");
  const baseDomain =
    hostParts.length > 2 ? hostParts.slice(-2).join(".") : url.hostname;
  return `${url.protocol}//auth.${baseDomain}${url.port ? `:${url.port}` : ""}`;
}

/**
 * Build a WebAuthn verification URL with return_to parameter.
 * Pass mode="popup" when the ceremony runs in a popup window that reports
 * its result back to the opener via postMessage instead of navigating return_to.
 */
export function buildWebAuthnVerifyUrl(
  returnTo?: string,
  mode?: "redirect" | "popup"
): string {
  const authOrigin = getAuthOrigin();
  const returnUrl = returnTo || globalThis.location.href;
  const url = `${authOrigin}/verify/webauthn?return_to=${encodeURIComponent(returnUrl)}`;
  return mode === "popup" ? `${url}&mode=popup` : url;
}

/**
 * Build a WebAuthn registration URL with return_to parameter
 */
export function buildWebAuthnRegisterUrl(returnTo?: string): string {
  const authOrigin = getAuthOrigin();
  const returnUrl = returnTo || globalThis.location.href;
  return `${authOrigin}/register/webauthn?return_to=${encodeURIComponent(returnUrl)}`;
}

/**
 * Where to send the user to set up a security key. A native app's page is on
 * localhost, which is no origin of the relying party and has no auth host: it
 * names its security page on the web instead, opened in the phone's browser.
 * That browser may be signed in as someone else, so the link names the app's
 * account and the page compares (office#430).
 */
export function webAuthnSetupUrl(accountId?: string): string {
  const page = getKratosConfig().securitySettingsUrl?.();
  if (!page) return buildWebAuthnRegisterUrl();
  if (!accountId) return page;
  const url = new URL(page);
  url.searchParams.set("account", accountId);
  return url.toString();
}
