import { mount } from "@vue/test-utils";
import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h } from "vue";
import { ApiError } from "../../openapi/core/core/ApiError";
import { AuthService } from "../../openapi/core/services/AuthService";
import {
  publicFormError,
  solveChallenge,
  useHumanCheck,
} from "./useHumanCheck";

const challenge = (salt: string, number: number) => ({
  salt,
  challenge: createHash("sha256").update(`${salt}:${number}`).digest("hex"),
  signature: "signed",
  maxNumber: 1000,
});

function harness() {
  let api!: ReturnType<typeof useHumanCheck>;
  mount(
    defineComponent({
      setup() {
        api = useHumanCheck();
        return () => h("div");
      },
    })
  );
  return api;
}

describe("the check against bots", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("finds the number and sends it with what was signed", async () => {
    const c = challenge("s1", 777);
    expect(JSON.parse(atob(await solveChallenge(c)))).toEqual({
      salt: "s1",
      challenge: c.challenge,
      signature: "signed",
      number: 777,
    });
  });

  it("starts before it is asked for, and never gives the same proof twice", async () => {
    let n = 0;
    const fetched = vi
      .spyOn(AuthService, "getAuthChallenge")
      .mockImplementation((() =>
        Promise.resolve(challenge(`s${++n}`, 3))) as never);
    const { takeProof } = harness();
    expect(fetched).toHaveBeenCalledTimes(1);
    const first = await takeProof();
    const second = await takeProof();
    expect(second).not.toBe(first);
  });

  it("asks again after a failed fetch", async () => {
    vi.spyOn(AuthService, "getAuthChallenge")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(challenge("s2", 5) as never);
    const { takeProof } = harness();
    expect(JSON.parse(atob(await takeProof())).salt).toBe("s2");
  });

  it("replaces a proof that is about to expire", async () => {
    let n = 0;
    vi.spyOn(AuthService, "getAuthChallenge").mockImplementation((() =>
      Promise.resolve(challenge(`s${++n}`, 3))) as never);
    const now = vi.spyOn(Date, "now").mockReturnValue(0);
    const { takeProof } = harness();
    now.mockReturnValue(9 * 60 * 1000);
    expect(JSON.parse(atob(await takeProof())).salt).toBe("s2");
  });

  it("says in words what the server refused", () => {
    const refused = (body: unknown) =>
      new ApiError({} as never, { status: 400, body } as never, "refused");
    const t = (key: string, named?: Record<string, unknown>) =>
      `${key} ${named?.minutes ?? ""}`.trim();
    expect(
      publicFormError(
        refused({ code: "too_many_addresses", retryAfterMinutes: 40 }),
        t
      )
    ).toBe("auth.publicForm.tooManyAddresses 40");
    expect(publicFormError(refused({ code: "address_unreachable" }), t)).toBe(
      "auth.publicForm.addressUnreachable"
    );
    expect(publicFormError(refused({ error: "boom" }), t)).toBeNull();
  });
});
