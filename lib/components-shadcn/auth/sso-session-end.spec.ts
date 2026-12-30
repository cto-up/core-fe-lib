// @vitest-environment happy-dom
// A company sign-in that ends while somebody works (platform ADR 105, office#1437).
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { createMemoryHistory, createRouter } from "vue-router";
import { defineComponent, ref } from "vue";
import enUS from "../i18n/en-US";
import { initializeAuth } from "./initializeAuth";
import SsoSessionEnd from "./SsoSessionEnd.vue";
import SsoRenewPage from "./SsoRenewPage.vue";
import { configureKratos } from "../../authentication/core/kratos-config";
import { SSO_CHANNEL } from "../../authentication/core/sso";
import { useSsoSessionStore } from "../../authentication/vue";
import { kratosService } from "../../authentication/core/kratos-service";
import { AuthService } from "../../openapi/core";
import { notificationServiceKey } from "../../plugins/injection-keys";

vi.mock("../../authentication/core/kratos-service", async (original) => ({
  ...(await original<object>()),
  kratosService: {
    initLoginFlow: () => undefined,
    getSession: () => undefined,
    logout: () => undefined,
    invalidateSession: () => undefined,
    addResponseInterceptor: () => undefined,
    buildFlowSubmitUrl: (action: string) => action,
  },
}));

const { baseURL, withCredentials, adapter } = axios.defaults;
const HOUR = 3_600_000;
let signedIn: boolean;
let calls: InternalAxiosRequestConfig[];
let page: VueWrapper;
let pinia: ReturnType<typeof createPinia>;
let channel: BroadcastChannel;

const Editor = defineComponent({
  components: { SsoSessionEnd },
  setup() {
    const text = ref("");
    const said = ref("");
    const send = () =>
      axios.post("/api/v1/messages", { text: text.value }).then(
        () => (said.value = "sent"),
        () => (said.value = "refused")
      );
    return { text, said, send };
  },
  template:
    '<textarea v-model="text" /><button id="send" @click="send" /><p id="said">{{ said }}</p><SsoSessionEnd />',
});

const plugins = () => [
  pinia,
  createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": enUS } as never,
  }),
];
const provide = {
  [notificationServiceKey as symbol]: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
};
const dialog = () =>
  document.querySelector('[data-testid="sso-session-dialog"]');
const press = async (text: string) => {
  [...document.querySelectorAll("button")]
    .find((b) => b.textContent?.trim() === text)!
    .click();
  await flushPromises();
};
async function signedInAgain() {
  channel.postMessage("");
  await vi.waitFor(() => expect(useSsoSessionStore().asking).toBe(false));
  await flushPromises();
}

beforeEach(async () => {
  pinia = createPinia();
  setActivePinia(pinia);
  sessionStorage.clear();
  channel = new BroadcastChannel(SSO_CHANNEL);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: Editor, meta: { requiresAuth: true } },
      { path: "/auth/sso/renew", component: SsoRenewPage },
    ],
  });
  await router.push("/");
  initializeAuth();
  axios.interceptors.request.clear();
  signedIn = true;
  calls = [];
  axios.defaults.adapter = async (config) => {
    calls.push(config);
    const headers = signedIn
      ? { "x-session-ends-at": new Date(Date.now() + 24 * HOUR).toISOString() }
      : {};
    const response = {
      status: signedIn ? 200 : 401,
      statusText: "",
      data: signedIn ? {} : { code: "sso_required" },
      headers,
      config,
    };
    if (signedIn) return response;
    throw new AxiosError("401", "ERR_BAD_REQUEST", config, null, response);
  };
  page = mount(Editor, {
    attachTo: document.body,
    global: { plugins: [...plugins(), router], provide },
  });
});
afterEach(() => {
  page.unmount();
  channel.close();
  axios.interceptors.response.clear();
  Object.assign(axios.defaults, { baseURL, withCredentials, adapter });
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("while somebody works", () => {
  it("keeps what they type, and sends the request again", async () => {
    await axios.get("/api/v1/me");
    signedIn = false;
    await page.get("textarea").setValue("a long message");
    await page.get("#send").trigger("click");
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    const tab = vi.spyOn(window, "open").mockReturnValue(null);
    await press("Sign in again");
    expect(tab).toHaveBeenCalledWith("/auth/sso/renew", "_blank");
    expect(page.get("textarea").element.value).toBe("a long message");

    signedIn = true;
    await signedInAgain();
    await vi.waitFor(() => expect(page.get("#said").text()).toBe("sent"));
    expect(JSON.parse(calls.at(-1)!.data as string)).toEqual({
      text: "a long message",
    });
    expect(dialog()).toBeNull();
  });

  it("does not go round when they come back and are refused", async () => {
    await axios.get("/api/v1/me");
    signedIn = false;
    await page.get("#send").trigger("click");
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    const before = calls.length;
    channel.postMessage("");
    await vi.waitFor(() => expect(dialog()?.textContent).toContain("code"));
    expect(calls.length).toBe(before + 1);
    expect(page.get("#said").text()).toBe("refused");
    for (const text of ["sso_required", "Try again", "Sign out"])
      expect(dialog()?.textContent).toContain(text);
    await expect(axios.get("/api/v1/x")).rejects.toThrow();
    expect(calls.length).toBe(before + 2);
  });

  it("lets them finish first, and keeps the way back in sight", async () => {
    await axios.get("/api/v1/me");
    signedIn = false;
    await page.get("#send").trigger("click");
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    await press("Not now");
    expect(page.get("#said").text()).toBe("refused");
    expect(page.get('[data-testid="sso-session-notice"]').text()).toContain(
      "has ended"
    );
    await expect(axios.get("/api/v1/x")).rejects.toThrow();
    expect(dialog()).toBeNull();
  });

  it("warns ten minutes before", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    page.unmount();
    page = mount(Editor, {
      attachTo: document.body,
      global: { plugins: plugins(), provide },
    });
    const notice = () => page.find('[data-testid="sso-session-notice"]');
    useSsoSessionStore().noteEnd(new Date(Date.now() + HOUR).toISOString());
    await flushPromises();
    expect(notice().exists()).toBe(false);
    vi.advanceTimersByTime(51 * 60_000);
    await flushPromises();
    expect(notice().text()).toContain("in 9 minutes");
    const tab = vi.spyOn(window, "open").mockReturnValue(null);
    await press("Stay signed in");
    expect(tab).toHaveBeenCalled();
  });
});

describe("a page that has just been opened", () => {
  it("leaves by itself once, then says that it did not work", async () => {
    signedIn = false;
    const leave = vi
      .spyOn(globalThis.location, "assign")
      .mockImplementation(() => undefined);
    void axios.get("/api/v1/x").catch(() => undefined);
    await vi.waitFor(() => expect(leave).toHaveBeenCalledOnce());
    expect(leave.mock.calls[0][0]).toContain("/auth/sso/renew?from=");
    await expect(axios.get("/api/v1/x")).rejects.toThrow();
    expect(leave).toHaveBeenCalledOnce();
    expect(useSsoSessionStore().refused).toBe(true);
  });
});

it("does not ask on the pages that sign in", async () => {
  await axios.get("/api/v1/me");
  signedIn = false;
  history.replaceState(null, "", "/auth/sso/renew?done=1");
  await expect(axios.get("/api/v1/x")).rejects.toThrow();
  history.replaceState(null, "", "/");
  expect(useSsoSessionStore().asking).toBe(false);
});

describe("the page that signs in again", () => {
  async function open(url: string, discover = vi.fn()) {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/:all(.*)*", component: { template: "<i />" } }],
    });
    await router.push(url);
    const renew = mount(SsoRenewPage, {
      props: { discover },
      global: { plugins: [...plugins(), router], provide },
    });
    await flushPromises();
    return { renew, router };
  }

  it("asks Kratos for a new sign-in without signing out", async () => {
    const login = vi
      .spyOn(kratosService, "initLoginFlow")
      .mockRejectedValue(new Error("stop here"));
    const { renew } = await open(
      "/auth/sso/renew?from=/pages/7",
      vi.fn().mockResolvedValue({ sso: true, ticket: "t" })
    );
    expect(login.mock.calls[0][0]).toBe(true);
    expect(login.mock.calls[0][1]).toContain("done=1&from=%2Fpages%2F7");
    expect(renew.find('[role="alert"]').exists()).toBe(true);
    renew.unmount();
  });

  it("tells the other tabs, then closes or goes back", async () => {
    vi.spyOn(AuthService, "completeSocialSignIn").mockResolvedValue(
      undefined as never
    );
    vi.spyOn(kratosService, "getSession").mockResolvedValue(null);
    const close = vi.spyOn(window, "close").mockImplementation(() => undefined);
    const told = vi.fn();
    channel.onmessage = told;
    const tab = await open("/auth/sso/renew?done=1");
    expect(close).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(told).toHaveBeenCalled());
    tab.renew.unmount();
    const same = await open("/auth/sso/renew?done=1&from=/pages/7");
    await vi.waitFor(() =>
      expect(same.router.currentRoute.value.path).toBe("/pages/7")
    );
    expect(close).toHaveBeenCalledOnce();
    same.renew.unmount();
  });
});

// office#1433
describe("in a phone app", () => {
  const again = vi.fn();
  beforeEach(() => {
    again.mockReset().mockResolvedValue(undefined);
    configureKratos({
      publicUrl: "/kratos-native",
      appSignIn: { start: vi.fn(), again },
    });
  });
  afterEach(() => configureKratos({ publicUrl: "/kratos" }));

  it("asks before it opens the phone's browser, then sends the request again", async () => {
    signedIn = false;
    await page.get("textarea").setValue("a long message");
    await page.get("#send").trigger("click");
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    expect(again).not.toHaveBeenCalled();
    const tab = vi.spyOn(window, "open").mockReturnValue(null);
    await press("Sign in again");
    expect(again).toHaveBeenCalledTimes(1);
    expect(tab).not.toHaveBeenCalled();
    signedIn = true;
    await signedInAgain();
    await vi.waitFor(() => expect(page.get("#said").text()).toBe("sent"));
  });

  it("says so when the browser cannot open", async () => {
    again.mockRejectedValue(new Error("offline"));
    signedIn = false;
    await page.get("#send").trigger("click");
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    await press("Sign in again");
    await vi.waitFor(() => expect(useSsoSessionStore().refused).toBe(true));
  });
});
