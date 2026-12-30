/** Company sign-in (platform ADR 105). The product supplies `SsoDiscover`: this library knows no SSO API. */

/** The one provider Kratos knows for every company; the ticket says which. */
export const SSO_PROVIDER = "sso";

export interface SsoFound {
  sso: boolean;
  /** Goes to Kratos as `upstream_parameters.acr_values`. */
  ticket?: string;
  connectionName?: string;
  required?: boolean;
  /** The organization's, given to a phone app only. */
  subdomain?: string;
}

/** Asks which company signs this email in; with nothing, the one of this address. */
export type SsoDiscover = (ask: {
  email?: string;
  connectionId?: string;
  fresh?: boolean;
  app?: boolean;
}) => Promise<SsoFound>;

const SIGNED_OUT = "sso:signed-out";

/** After a sign-out in this browser, the next person must say who they are again. */
export const ssoSignOut = {
  note: () => write(() => localStorage.setItem(SIGNED_OUT, "1")),
  forget: () => write(() => localStorage.removeItem(SIGNED_OUT)),
  happened: () => {
    try {
      return localStorage.getItem(SIGNED_OUT) === "1";
    } catch {
      return false;
    }
  },
};

function write(change: () => void) {
  try {
    change();
  } catch {
    /* no storage: nothing to remember */
  }
}

const TRIP = "sso:trip";

/** One automatic trip to the provider per page, so that a refusal cannot go round. */
export const ssoTrip = {
  mayStart(page: string): boolean {
    try {
      if (sessionStorage.getItem(TRIP) === page) return false;
      sessionStorage.setItem(TRIP, page);
      return true;
    } catch {
      return false;
    }
  },
  forget: () => write(() => sessionStorage.removeItem(TRIP)),
};

/** The page that signs in again: each app mounts SsoRenewPage there. */
export const SSO_RENEW_PATH = "/auth/sso/renew";

/** How a tab that signed in again tells the others of this app. */
export const SSO_CHANNEL = "sso-renewed";
