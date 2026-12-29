// @vitest-environment happy-dom
import axios, { AxiosError } from "axios";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { initializeAuth } from "./initializeAuth";
import { useAal2Store } from "../../authentication/vue";

const { baseURL, withCredentials, adapter } = axios.defaults;

function refuse(code: string) {
  axios.defaults.adapter = (config) =>
    Promise.reject(
      new AxiosError("403", "ERR_BAD_REQUEST", config, null, {
        status: 403,
        statusText: "Forbidden",
        data: { code, message: "refused" },
        headers: {},
        config,
      })
    );
}

describe("an organization that requires a second factor", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    initializeAuth();
    // It reads the session over the network before each call.
    axios.interceptors.request.clear();
  });
  afterEach(() => {
    axios.interceptors.response.clear();
    Object.assign(axios.defaults, { baseURL, withCredentials, adapter });
    globalThis.history.replaceState(null, "", "/");
  });

  it("asks who has none to add one, and refuses the call", async () => {
    refuse("mfa_required");
    await expect(axios.get("/api/v1/x")).rejects.toThrow();
    expect(useAal2Store().state).toMatchObject({
      show: true,
      mfaRequired: true,
    });
    useAal2Store().resolveVerification(false);
    expect(useAal2Store().state).toMatchObject({
      show: false,
      mfaRequired: false,
    });
  });

  it("does not cover the page where they add it", async () => {
    globalThis.history.replaceState(null, "", "/user/me/security");
    refuse("mfa_required");
    await expect(axios.get("/api/v1/x")).rejects.toThrow();
    expect(useAal2Store().state.show).toBe(false);
  });

  it("leaves any other refusal alone", async () => {
    refuse("forbidden");
    await expect(axios.get("/api/v1/x")).rejects.toThrow();
    expect(useAal2Store().state.show).toBe(false);
  });
});
