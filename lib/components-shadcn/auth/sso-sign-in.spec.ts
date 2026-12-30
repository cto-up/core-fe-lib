// @vitest-environment happy-dom
// Company sign-in on the sign-in form (platform ADR 105, office#1436).
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";
import { createMemoryHistory, createRouter } from "vue-router";
import enUS from "../i18n/en-US";
import SigninForm from "./SigninForm.vue";
import {
  getOidcProviders,
  kratosService,
  type KratosFlow,
} from "../../authentication/core/kratos-service";
import { ssoSignOut, type SsoFound } from "../../authentication/core/sso";
import { configureKratos } from "../../authentication/core/kratos-config";
import { notificationServiceKey } from "../../plugins/injection-keys";
import { useTenantStore } from "../../stores/tenant-store";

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

const flow = {
  id: "f1",
  type: "browser",
  ui: {
    action: "https://auth.example/self-service/login?flow=f1",
    method: "POST",
    nodes: [
      {
        type: "input",
        group: "default",
        attributes: { name: "csrf_token", value: "c" },
      },
      ...["google", "sso"].map((value) => ({
        type: "input",
        group: "oidc",
        attributes: { name: "provider", value },
      })),
    ],
  },
} as unknown as KratosFlow;

let form: VueWrapper;
let sent: Record<string, string>[];
const nobody: SsoFound = { sso: false };
const alpha: SsoFound = {
  sso: true,
  ticket: "t1",
  connectionName: "Alpha",
  required: false,
};

async function open(
  discover?: (ask: Record<string, unknown>) => SsoFound | Error,
  url = "/signin"
) {
  const asked = vi.fn(async (ask: Record<string, unknown>) => {
    const found = discover!(ask);
    if (found instanceof Error) throw found;
    return found;
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/:all(.*)*", component: { template: "<i />" } }],
  });
  await router.push(url);
  form = mount(SigninForm, {
    attachTo: document.body,
    props: {
      socialReturnPath: "/auth/social/callback",
      ...(discover ? { discover: asked as never } : {}),
    },
    global: {
      plugins: [
        router,
        createI18n({
          legacy: false,
          locale: "en-US",
          messages: { "en-US": enUS } as never,
        }),
      ],
      provide: {
        [notificationServiceKey as symbol]: {
          error: vi.fn(),
          success: vi.fn(),
          info: vi.fn(),
        },
      },
    },
  });
  await flushPromises();
  return asked;
}
const at = (id: string) => form.find(`[data-testid="${id}"]`);
const press = async (id: string) => {
  await at(id).trigger("click");
  await flushPromises();
  await flushPromises();
};
async function type(address: string) {
  await form.get("#email").setValue(address);
  await press("sso-continue");
}

beforeEach(() => {
  setActivePinia(createPinia());
  useTenantStore().setTenant({ allow_social_sign_in: true } as never);
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => kept.set(k, v),
    removeItem: (k: string) => kept.delete(k),
  });
  sent = [];
  vi.spyOn(kratosService, "initLoginFlow").mockResolvedValue(flow);
  vi.spyOn(kratosService, "getSession").mockResolvedValue(null);
  vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(function (
    this: HTMLFormElement
  ) {
    sent.push(
      Object.fromEntries(
        [...this.querySelectorAll("input")].map((i) => [i.name, i.value])
      )
    );
  });
});
afterEach(() => {
  form?.unmount();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the email comes first", () => {
  it("sends a company's email to its provider, back to where it was going", async () => {
    const asked = await open(
      (ask) => (ask.email ? alpha : nobody),
      "/signin?from=/pages/7"
    );
    expect(form.find("#password").exists()).toBe(false);
    await type("ann@alpha.com");
    expect(asked).toHaveBeenLastCalledWith({
      email: "ann@alpha.com",
      fresh: false,
    });
    expect(sent).toEqual([
      {
        csrf_token: "c",
        provider: "sso",
        "upstream_parameters.acr_values": "t1",
      },
    ]);
    expect(kratosService.initLoginFlow).toHaveBeenLastCalledWith(
      false,
      expect.stringContaining("/auth/social/callback?from=%2Fpages%2F7")
    );
  });

  it("asks anybody else for a password, beside the email", async () => {
    await open(() => nobody);
    await type("bob@gmail.com");
    expect(sent).toEqual([]);
    const email = form.get<HTMLInputElement>("#email").element;
    expect(email.value).toBe("bob@gmail.com");
    expect(email.autocomplete).toBe("username");
    const password = form.get<HTMLInputElement>("#password").element;
    expect(password.autocomplete).toBe("current-password");
    expect(document.activeElement).toBe(password);
    await press("sso-change-email");
    expect(form.find("#password").exists()).toBe(false);
    expect(document.activeElement).toBe(form.get("#email").element);
  });

  it("offers the ways of today when the provider is not required", async () => {
    await open(() => alpha);
    expect(at("sso-company").text()).toBe("Continue with Alpha");
    expect(form.find("#email").exists()).toBe(true);
    await press("sso-other-way");
    expect(form.find("#password").exists()).toBe(true);
    expect(at("sso-company").exists()).toBe(false);
  });

  it("shows one button and no email where it is required", async () => {
    await open(() => ({ ...alpha, required: true }));
    expect(at("sso-company").exists()).toBe(true);
    expect(form.find("#email").exists()).toBe(false);
    await press("sso-company");
    expect(sent[0]["upstream_parameters.acr_values"]).toBe("t1");
  });

  it("has the provider ask again after a sign-out in this browser", async () => {
    ssoSignOut.note();
    const asked = await open((ask) => (ask.email ? alpha : nobody));
    await type("ann@alpha.com");
    expect(asked).toHaveBeenLastCalledWith({
      email: "ann@alpha.com",
      fresh: true,
    });
  });

  it("starts at once from an app tile", async () => {
    const asked = await open(() => alpha, "/signin?sso=c1");
    expect(asked).toHaveBeenCalledWith({ connectionId: "c1", fresh: false });
    expect(sent).toHaveLength(1);
  });

  it("says why when it cannot ask, and keeps the email", async () => {
    await open((ask) =>
      ask.email ? Object.assign(new Error("x"), { status: 429 }) : nobody
    );
    await type("ann@alpha.com");
    expect(form.get('[role="alert"]').text()).toContain("Too many attempts");
    expect(form.get<HTMLInputElement>("#email").element.value).toBe(
      "ann@alpha.com"
    );
  });
});

describe("a refusal", () => {
  it("says that the organization's sign-in is down, and tries again", async () => {
    const asked = await open(
      () => alpha,
      "/signin?sso_error=sso_provider_down&ref=ab12&email=ann@alpha.com"
    );
    const said = form.get('[role="alert"]');
    expect(said.text()).toContain("not here");
    expect(said.text()).toContain("ab12");
    await said.get("button").trigger("click");
    await flushPromises();
    expect(asked).toHaveBeenLastCalledWith({
      email: "ann@alpha.com",
      fresh: false,
    });
    expect(sent).toHaveLength(1);
  });

  it("shows no text that the address makes up", async () => {
    await open(() => nobody, "/signin?sso_error=call+0800+now");
    expect(form.text()).not.toContain("0800");
    expect(form.text()).toContain("Something went wrong");
  });
});

it("without discover, asks for both at once, as before", async () => {
  await open();
  expect(form.find("#email").exists()).toBe(true);
  expect(form.find("#password").exists()).toBe(true);
  expect(at("sso-continue").exists()).toBe(false);
  expect(form.get("#email").attributes("autocomplete")).toBeUndefined();
});

it("never makes a button of the companies' provider", () => {
  expect(getOidcProviders(flow).map((p) => p.value)).toEqual(["google"]);
});

// office#1433
describe("in a phone app", () => {
  const start = vi.fn();
  beforeEach(() => {
    start.mockReset().mockResolvedValue(undefined);
    configureKratos({
      publicUrl: "/kratos-native",
      appSignIn: { start, again: vi.fn() },
    });
  });
  afterEach(() => configureKratos({ publicUrl: "/kratos" }));

  it("opens the phone's browser, and keeps the email when they come back without signing in", async () => {
    const asked = await open((ask) =>
      ask.email ? { ...alpha, subdomain: "alpha" } : nobody
    );
    await type("ann@alpha.com");
    expect(asked).toHaveBeenLastCalledWith(
      expect.objectContaining({ email: "ann@alpha.com", app: true })
    );
    expect(start).toHaveBeenCalledWith("sso", {
      ticket: "t1",
      subdomain: "alpha",
      returnTo: "/auth/social/callback",
    });
    expect(sent).toEqual([]);
    expect(form.get<HTMLInputElement>("#email").element.value).toBe(
      "ann@alpha.com"
    );
    await press("sso-continue");
    expect(start).toHaveBeenCalledTimes(2);
  });
});
