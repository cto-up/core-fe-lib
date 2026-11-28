import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MeService } from "../../openapi/core/services/MeService";
import { useDetectTimeZone } from "./useDetectTimeZone";

const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;

describe("useDetectTimeZone", () => {
  let detect: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    sessionStorage.clear();
    detect = vi
      .spyOn(MeService, "detectMeTimeZone")
      .mockResolvedValue(undefined as never);
  });
  afterEach(() => vi.restoreAllMocks());

  it("posts the browser's zone once per session", async () => {
    await useDetectTimeZone();
    await useDetectTimeZone();
    expect(detect).toHaveBeenCalledOnce();
    expect(detect).toHaveBeenCalledWith({ timeZone: browser });
  });

  it("posts again when the browser's zone changed during the session", async () => {
    sessionStorage.setItem("core.timeZoneDetected", "Pacific/Fiji");
    await useDetectTimeZone();
    expect(detect).toHaveBeenCalledWith({ timeZone: browser });
  });

  it("retries after a failed post", async () => {
    detect.mockRejectedValueOnce(new Error("offline"));
    await useDetectTimeZone();
    await useDetectTimeZone();
    expect(detect).toHaveBeenCalledTimes(2);
  });

  it("still posts when session storage throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    await expect(useDetectTimeZone()).resolves.toBeUndefined();
    expect(detect).toHaveBeenCalledOnce();
  });
});
