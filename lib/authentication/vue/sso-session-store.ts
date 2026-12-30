/**
 * The end of a company sign-in (platform ADR 105): when it comes, and the
 * requests that wait while the person signs in again in another tab.
 */
import { defineStore } from "pinia";
import { ref } from "vue";
import { appSignIn } from "../core/kratos-config";
import { SSO_CHANNEL, SSO_RENEW_PATH, ssoTrip } from "../core/sso";

export const useSsoSessionStore = defineStore("sso-session", () => {
  const endsAt = ref<Date | null>(null);
  /** Asked over the page. */
  const asking = ref(false);
  /** They came back, and were refused all the same. */
  const refused = ref(false);
  /** "Not now": the notice stays, no dialog comes back by itself. */
  const later = ref(false);

  let waiting: ((again: boolean) => void)[] = [];
  let channel: BroadcastChannel | null = null;

  function release(again: boolean) {
    const all = waiting;
    waiting = [];
    all.forEach((go) => go(again));
  }

  function listen() {
    if (channel || typeof BroadcastChannel === "undefined") return;
    channel = new BroadcastChannel(SSO_CHANNEL);
    channel.onmessage = () => {
      asking.value = refused.value = later.value = false;
      endsAt.value = null;
      release(true);
    };
  }

  /** What an answer of the API says of the session. */
  function noteEnd(value: unknown) {
    const end = new Date(String(value ?? ""));
    if (!value || Number.isNaN(end.getTime())) return;
    listen();
    endsAt.value = end;
    asking.value = refused.value = later.value = false;
    ssoTrip.forget();
  }

  /** Resolves true once they signed in again: the request can be sent again. */
  function signInAgain(): Promise<boolean> {
    if (later.value || refused.value) return Promise.resolve(false);
    listen();
    // Nothing was answered yet: the page has just been opened, and holds
    // nothing to lose. It leaves by itself, once.
    const page = globalThis.location.pathname;
    const app = appSignIn();
    if (!app && !endsAt.value && ssoTrip.mayStart(page)) {
      const { pathname, search, hash } = globalThis.location;
      globalThis.location.assign(
        `${SSO_RENEW_PATH}?from=${encodeURIComponent(pathname + search + hash)}`
      );
      return new Promise(() => undefined);
    }
    if (!app && !endsAt.value) {
      refuse();
      return Promise.resolve(false);
    }
    asking.value = true;
    return new Promise((resolve) => waiting.push(resolve));
  }

  function refuse() {
    asking.value = refused.value = true;
    release(false);
  }

  function openProvider() {
    listen();
    later.value = refused.value = false;
    const app = appSignIn();
    if (app) app.again().catch(refuse);
    else globalThis.open(SSO_RENEW_PATH, "_blank");
  }

  function notNow() {
    asking.value = refused.value = false;
    later.value = true;
    release(false);
  }

  /** They signed out. */
  function forget() {
    asking.value = refused.value = later.value = false;
    endsAt.value = null;
    release(false);
  }

  return {
    endsAt,
    asking,
    refused,
    later,
    noteEnd,
    signInAgain,
    refuse,
    openProvider,
    notNow,
    forget,
  };
});
