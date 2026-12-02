import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Native mode (office#59): a Capacitor app has no Kratos session cookie, so a
 * configured token store switches the client to API flows, keeps the token the
 * flow returns, and signs out through the API.
 */

let get: ReturnType<typeof vi.fn>;
let post: ReturnType<typeof vi.fn>;
let del: ReturnType<typeof vi.fn>;
let createConfig: Record<string, unknown> = {};

vi.mock("axios", () => {
  const create = vi.fn((cfg: Record<string, unknown>) => {
    createConfig = cfg;
    return {
      get: (...a: unknown[]) => get(...a),
      post: (...a: unknown[]) => post(...a),
      delete: (...a: unknown[]) => del(...a),
      defaults: { baseURL: "/kratos-native" },
      interceptors: { response: { use: () => 0 } },
    };
  });
  return { default: { create }, create };
});

function memoryStore(initial: string | null = null) {
  let token = initial;
  return {
    get: vi.fn(async () => token),
    set: vi.fn(async (t: string) => {
      token = t;
    }),
    clear: vi.fn(async () => {
      token = null;
    }),
    peek: () => token,
  };
}

async function newService(store?: ReturnType<typeof memoryStore>) {
  vi.resetModules();
  const { configureKratos } = await import("./kratos-config");
  configureKratos({ publicUrl: "/kratos-native", sessionToken: store });
  const mod = await import("./kratos-service");
  void mod.kratosService.invalidateSession;
  return mod.kratosService;
}

beforeEach(() => {
  get = vi.fn(async () => ({
    data: { id: "flow-1", ui: { nodes: [] } },
    headers: {},
  }));
  post = vi.fn();
  del = vi.fn(async () => ({ data: {} }));
});

describe("Kratos client in a native app", () => {
  it("starts API flows and sends no cookie", async () => {
    const svc = await newService(memoryStore());
    await svc.initLoginFlow();
    await svc.initRegistrationFlow();
    await svc.initRecoveryFlow();
    await svc.initSettingsFlow();
    await svc.initVerificationFlow();
    const urls = get.mock.calls.map((c) => String(c[0]));
    expect(urls.every((u) => u.includes("/api"))).toBe(true);
    expect(urls.some((u) => u.includes("/browser"))).toBe(false);
    expect(createConfig.withCredentials).toBe(false);
  });

  it("accepts a second-factor flow with no method, which Kratos sends as null nodes", async () => {
    const svc = await newService(memoryStore());
    get.mockResolvedValue({ data: { id: "flow-2", ui: { nodes: null } } });
    await expect(svc.initAal2UpgradeFlow()).resolves.toMatchObject({
      id: "flow-2",
    });
  });

  it("keeps the session token a login returns", async () => {
    const store = memoryStore();
    const svc = await newService(store);
    post.mockResolvedValue({
      data: { session_token: "ory_st_abc", session: { active: true } },
    });
    await svc.submitLoginFlow("flow-1", {
      method: "password",
      identifier: "a@b.c",
      password: "x",
    } as never);
    expect(store.peek()).toBe("ory_st_abc");
  });

  it("keeps the token a recovery code continues with", async () => {
    const store = memoryStore();
    const svc = await newService(store);
    post.mockResolvedValue({
      data: {
        continue_with: [
          { action: "set_ory_session_token", ory_session_token: "ory_st_rec" },
        ],
      },
    });
    await svc.submitRecoveryFlow("flow-1", { method: "code", code: "123456" });
    expect(store.peek()).toBe("ory_st_rec");
  });

  it("signs out through the API with the token, then forgets it", async () => {
    const store = memoryStore("ory_st_abc");
    const svc = await newService(store);
    await svc.logout();
    expect(del).toHaveBeenCalledWith("/self-service/logout/api", {
      data: { session_token: "ory_st_abc" },
    });
    expect(store.peek()).toBeNull();
  });

  it("forgets the token even when the sign-out call fails (offline)", async () => {
    const store = memoryStore("ory_st_abc");
    const svc = await newService(store);
    del.mockRejectedValue(new Error("network"));
    await svc.logout();
    expect(store.peek()).toBeNull();
  });
});

describe("Kratos client in the browser", () => {
  it("keeps browser flows and the cookie", async () => {
    const svc = await newService();
    await svc.initLoginFlow();
    expect(String(get.mock.calls[0][0])).toContain(
      "/self-service/login/browser"
    );
    expect(createConfig.withCredentials).toBe(true);
  });
});
