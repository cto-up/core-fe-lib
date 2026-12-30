/**
 * Authentication Boot
 *
 * Single entry point for all auth-related setup:
 * - Configures the shared Kratos library (core-fe-lib)
 * - Sets up axios defaults and interceptors for session handling
 * - Configures OpenAPI client credentials
 * - Handles AAL2 (MFA) error interception
 */

import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { OpenAPI } from "../../openapi/core";
import {
  configureKratos,
  kratosService,
  isAal2Required,
  isMfaRequired,
  isSessionRefreshRequired,
  handleAal2Error,
  useAal2Store,
  useSsoSessionStore,
} from "../../authentication/vue";
import type {
  AppSignIn,
  SessionTokenStore,
} from "../../authentication/core/kratos-config";
import type { Router } from "vue-router";

/** Sent by the API while a session has an end of its own (platform ADR 105). */
const SESSION_ENDS_AT = "x-session-ends-at";

const refusalCode = (error: AxiosError) =>
  (error.response?.data as { code?: string } | undefined)?.code;

const SECURITY_PATH = "/user/me/security";

export interface InitializeAuthOptions {
  /** Path the user is redirected to on session expiry. Defaults to `/signin`. */
  signinPath?: string;
  /**
   * The app's router, so the 401 handler can tell an auth-required route from
   * a public one. Optional and backwards compatible: without it the handler
   * declines to redirect rather than guessing, which is the safe direction.
   */
  router?: Router;
  /**
   * Set only in a native app (office#59): Kratos API flows, the session token
   * kept here and sent by the app, no cookies. Kratos is reached on
   * `/kratos-native`, which strips the Origin an API flow must not carry.
   */
  sessionToken?: SessionTokenStore;
  /** Set only in a native app: a provider's sign-in, in the phone's browser. */
  appSignIn?: AppSignIn;
  /** Set only in a native app: see `KratosConfig.securitySettingsUrl`. */
  securitySettingsUrl?: () => string;
}

/**
 * Initialize all authentication: shared Kratos config + axios/OpenAPI setup.
 * Must be called once at app startup before any API calls.
 */
export function initializeAuth(options: InitializeAuthOptions = {}) {
  const signinPath = options.signinPath ?? "/signin";
  // Set base URL from environment variable
  // If empty, use relative URLs (for Vite proxy in development)
  const baseURL = import.meta.env.VITE_HTTP_API || "";

  const native = Boolean(options.sessionToken);

  // Derive Kratos public URL from the same base
  const kratosPublicUrl = baseURL + (native ? "/kratos-native" : "/kratos");

  // Configure the shared Kratos library
  configureKratos({
    publicUrl: kratosPublicUrl,
    sessionToken: options.sessionToken,
    securitySettingsUrl: options.securitySettingsUrl,
    appSignIn: options.appSignIn,
  });

  // Set axios baseURL
  axios.defaults.baseURL = baseURL;

  // Session cookies in the browser; a native app sends its token instead.
  axios.defaults.withCredentials = !native;

  // Set OpenAPI BASE to empty since axios will handle the baseURL
  OpenAPI.BASE = "";

  // Enable credentials for OpenAPI client
  OpenAPI.WITH_CREDENTIALS = !native;

  // Request interceptor - Add session token and tenant context
  axios.interceptors.request.use(
    async (config) => {
      // Skip adding session token for Kratos self-service flows
      // These flows have their own CSRF tokens
      if (
        config.url?.startsWith(kratosPublicUrl) ||
        config.url?.includes("/self-service/")
      ) {
        return config; // ✅ Don't modify Kratos flow requests
      }

      // No session header. `ory_kratos_session` is HttpOnly (Ory's default,
      // and nothing in infra/ overrides it), so reading it from
      // `document.cookie` never returned anything and this only ever looked
      // like it was authenticating the request. `withCredentials` above is
      // what actually sends the cookie.
      //
      // X-Session-Token itself is still a real mechanism — native/mobile
      // clients on Kratos API flows hold a genuine session token and the
      // backend prefers that header over the cookie
      // (shared/auth/kratos/provider.go:70). A browser has no such token, and
      // sending anything else here shadows the cookie it would have accepted.

      try {
        // Get current Kratos session for tenant context
        const session = await kratosService.getSession();

        if (session?.active) {
          // Add tenant context from session metadata if available
          const tenantID = session.identity.metadata_public?.tenant_id;
          if (tenantID) {
            config.headers["X-Tenant-ID"] = tenantID;
          }
        }
      } catch {
        // Silently ignore session errors during recovery/registration flows
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor for AAL2 handling and 401 errors
  axios.interceptors.response.use(
    (response) => {
      const end = response.headers?.[SESSION_ENDS_AT];
      if (end) useSsoSessionStore().noteEnd(end);
      return response;
    },
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
        _aal2Retry?: boolean;
        _ssoRetry?: boolean;
      };

      // The company's sign-in is needed again. Asked over the page, so that
      // what is being written stays, then the request is sent again, once.
      if (refusalCode(error) === "sso_required") {
        const { pathname } = globalThis.location;
        const signingIn =
          pathname === signinPath || pathname.startsWith("/auth/");
        if ((native && !options.appSignIn) || signingIn) throw error;
        const sso = useSsoSessionStore();
        if (originalRequest._ssoRetry) sso.refuse();
        else if (await sso.signInAgain()) {
          originalRequest._ssoRetry = true;
          return axios(originalRequest);
        }
        throw error;
      }

      // Handle AAL2 errors first (before 401 handling)
      if (isAal2Required(error)) {
        console.log("🔐 AAL2 required error detected in interceptor");
        const aal2Store = useAal2Store();
        return handleAal2Error(error, originalRequest, aal2Store);
      }

      if (isMfaRequired(error)) {
        // Not on the page where they add one: its own calls all go through.
        if (globalThis.location.pathname !== SECURITY_PATH)
          useAal2Store().askToAddSecondFactor();
        return Promise.reject(error);
      }

      // Handle session refresh required (re-authentication needed)
      if (isSessionRefreshRequired(error)) {
        console.log("🔄 Session refresh required, logging out and redirecting");
        const params = new URLSearchParams(globalThis.location.search);
        const returnTo = params.get("return_to") ?? globalThis.location.href;
        try {
          await kratosService.logout();
        } catch {
          // best-effort logout — proceed to redirect regardless
        }
        if (native) {
          globalThis.location.href = signinPath;
          return Promise.reject(error);
        }
        const loginUrl = new URL(
          `${kratosPublicUrl}/self-service/login/browser`
        );
        loginUrl.searchParams.set("refresh", "true");
        loginUrl.searchParams.set("return_to", returnTo);
        globalThis.location.href = loginUrl.toString();
        return Promise.reject(error);
      }

      // If 401 and not already retried, session might be expired
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        // Don't redirect to signin for routes that don't require authentication.
        //
        // NOT useRoute(): that is a composable, and this runs inside an axios
        // interceptor where there is no component setup context — it returned
        // undefined and `.matched` threw a TypeError on EVERY 401, which
        // reached the learner as an unexplained "Network error" with a report
        // button on a page that had loaded fine.
        //
        // Without a router we cannot know whether this route needs auth, and
        // the safe answer is to leave the learner where they are: a wrong
        // redirect to sign-in loses their place, while not redirecting costs
        // only that the app's own guard handles it on the next navigation.
        const matched = options.router?.currentRoute.value.matched ?? [];
        const isAuthFlow = !matched.some((record) => record.meta.requiresAuth);

        try {
          // Try to get fresh session.
          //
          // `force: true` is REQUIRED, not defensive. getSession() is cached
          // (roadmap 020 item 3); a 401 is precisely the signal that whatever
          // we have cached is wrong, so re-reading the cache here would retry
          // with the same dead token and 401 again — except `_retry` is already
          // set, so the second failure would surface to the caller instead of
          // recovering. Force also re-primes the cache for every later caller.
          const session = await kratosService.getSession({ force: true });

          if (session?.active) {
            // Send NO session header on the retry. This used to set
            // `X-Session-Token = session.id`, which is the Kratos session
            // UUID — neither a cookie value nor a native token. The backend
            // reads that header BEFORE the cookie and wraps it as
            // `ory_kratos_session=<value>` for Kratos
            // (provider.go:70-77, :638), so the UUID shadowed the valid cookie
            // the browser sent on this very request and the retry 401'd. The
            // refetch above proves the session is live; it does not produce a
            // credential, and none is needed — withCredentials sends the cookie.
            const tenantID = session.identity.metadata_public?.tenant_id;
            if (tenantID) {
              originalRequest.headers["X-Tenant-ID"] = tenantID;
            }

            return axios(originalRequest);
          } else if (!isAuthFlow) {
            // Session is invalid, redirect to login (but not during auth flows)
            console.warn("Session expired, redirecting to login");
            globalThis.location.href = signinPath;
          }
        } catch (refreshError) {
          console.error("Session refresh failed:", refreshError);
          if (!isAuthFlow) {
            // Redirect to login (but not during auth flows)
            globalThis.location.href = signinPath;
          }
          throw refreshError instanceof Error
            ? refreshError
            : new Error(JSON.stringify(refreshError));
        }
      }
      throw error instanceof Error ? error : new Error(JSON.stringify(error));
    }
  );

  // Attach interceptor to the Kratos service's internal axios client so that
  // self-service flow errors (e.g. session_refresh_required on settings/webauthn)
  // are handled — they bypass the global axios instance entirely.
  kratosService.addResponseInterceptor(
    (response) => response,
    async (error: unknown) => {
      if (isSessionRefreshRequired(error)) {
        console.log(
          "🔄 [Kratos client] Session refresh required on self-service flow"
        );
        const aal2Store = useAal2Store();
        aal2Store.updateState({ show: true, sessionRefreshRequired: true });
        return Promise.reject(error);
      }
      return Promise.reject(error);
    }
  );

  // No OpenAPI.TOKEN resolver. It used to return `session.id` as a bearer
  // token, the same conflation as the 401 retry above: the session UUID is not
  // a credential. It was invisible because the backend only falls through to
  // `Authorization` when both the header and the cookie are absent
  // (provider.go:79-85) — and a browser that has no cookie has no session to
  // send either, so this never once carried a working credential. Cookie auth
  // needs no token resolver; `WITH_CREDENTIALS` above is the whole mechanism.
}
