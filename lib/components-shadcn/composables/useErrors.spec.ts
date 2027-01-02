import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useErrors } from "./useErrors";
import { useToast } from "../ui/toast/use-toast";
import { setErrorReportHandler } from "../support/errorReport";

const networkError = (method = "GET", url = "/api/v1/a") => ({
  code: "ERR_NETWORK",
  message: "Network Error",
  request: { method, url },
});

function setOnline(value: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(value);
}

describe("useErrors network failures (office#352)", () => {
  const { toasts } = useToast();

  beforeEach(() => {
    vi.useFakeTimers();
    toasts.value = [];
    setErrorReportHandler(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    setErrorReportHandler(null);
  });

  it("shows no toast for a GET that fails while offline", () => {
    setOnline(false);
    const { handleError } = useErrors();
    handleError(networkError("GET", "/api/v1/a"));
    handleError(networkError("GET", "/api/v1/b"));
    expect(toasts.value).toHaveLength(0);
  });

  it("shows one 'offline' toast that stays for failed saves while offline", () => {
    setOnline(false);
    const { handleError } = useErrors();
    handleError(networkError("POST", "/api/v1/a"));
    handleError(networkError("PUT", "/api/v1/b"));
    expect(toasts.value).toHaveLength(1);
    expect(toasts.value[0].title).toBe("You're offline");
    expect(toasts.value[0].action).toBeUndefined();
    vi.advanceTimersByTime(60_000);
    expect(toasts.value).toHaveLength(1);
  });

  it("collapses failures on several endpoints into one toast that stays while online", () => {
    setOnline(true);
    const { handleError } = useErrors();
    for (const url of ["/api/v1/a", "/api/v1/b", "/api/v1/c"])
      handleError(networkError("GET", url));
    expect(toasts.value).toHaveLength(1);
    expect(toasts.value[0].title).toBe("Connection problem");
    expect(toasts.value[0].action).toBeUndefined();
    vi.advanceTimersByTime(60_000);
    expect(toasts.value).toHaveLength(1);
  });

  it("treats a raw axios error's config.method as the method", () => {
    setOnline(false);
    const { handleError } = useErrors();
    handleError({ code: "ERR_NETWORK", config: { method: "delete" } });
    expect(toasts.value).toHaveLength(1);
  });

  it("still offers Report on a server error", () => {
    setOnline(true);
    const { handleError } = useErrors();
    handleError({ status: 500, request: { method: "GET", url: "/api/v1/a" } });
    expect(toasts.value).toHaveLength(1);
    expect(toasts.value[0].action).toBeDefined();
  });
});
