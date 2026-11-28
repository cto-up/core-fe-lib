import { MeService } from "../../openapi/core/services/MeService";

const POSTED_KEY = "core.timeZoneDetected";

export function browserTimeZone(): string | undefined {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
}

// Storage can throw (private mode, blocked site data): then the zone is posted on every call.
function postedZone(): string | null {
  try {
    return sessionStorage.getItem(POSTED_KEY);
  } catch {
    return null;
  }
}

function rememberPosted(zone: string) {
  try {
    sessionStorage.setItem(POSTED_KEY, zone);
  } catch {
    // see postedZone
  }
}

/**
 * Sends the browser's time zone once per browser session, for a product's
 * layout to call after sign-in. The server keeps it only while the user's zone
 * is automatic. A failed post is retried on the next call.
 */
export async function useDetectTimeZone(): Promise<void> {
  const zone = browserTimeZone();
  if (!zone || postedZone() === zone) return;
  try {
    await MeService.detectMeTimeZone({ timeZone: zone });
    rememberPosted(zone);
  } catch {
    // best effort: the profile page still shows and sets the zone
  }
}
