# Frontend Authentication & Authorization

## Overview

The frontend uses **Ory Kratos** for authentication and session management, with a shared library (`core-fe-lib`) providing reusable auth components, composables, and stores. The architecture supports multi-tenant access, role-based authorization, and multi-factor authentication (MFA/AAL2).

## Development

**_Default kratos configuration in core-lib uses domain_**:

```
ctoup.localhost
```

## Architecture

### Components

- **Ory Kratos**: Identity and session management (self-hosted)
- **core-fe-lib**: Shared authentication library
- **Axios Interceptors**: Automatic session handling and AAL2 enforcement
- **Pinia Stores**: User and AAL2 state management
- **Router Guards**: Route-level authorization

### Multi-Subdomain Setup

The platform uses subdomain-based multi-tenancy:

- **App subdomains**: `corpb.ctoup.localhost`, `tenant1.ctoup.localhost`
- **Auth subdomain**: `auth.ctoup.localhost` (Kratos public API)

All kratos requests are proxied to auth. subdomain
WebAuthn credentials are bound to the auth subdomain to ensure same-origin policy compliance across all tenants.

## Configuration

### 1. Kratos Proxy (Development)

Vite proxies both Kratos and backend API through the dev server to avoid CORS issues:

```typescript
// vite.config.ts
server: {
  proxy: {
    // Proxy Kratos API through Vite dev server
    "/kratos": {
      target: "http://localhost:4433", // Internal Kratos port
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/kratos/, ""),
      configure: (proxy, _options) => {
        proxy.on("proxyReq", (proxyReq, req, res) => {
          // Tell Kratos it's being accessed via the auth domain
          proxyReq.setHeader("Host", "auth.ctoup.localhost");
          proxyReq.setHeader("Origin", "http://auth.ctoup.localhost");
          proxyReq.setHeader("X-Forwarded-Host", "auth.ctoup.localhost");
        });
        proxy.on("proxyRes", (proxyRes, req, res) => {
          // Normalize cookies for cross-subdomain access
          const sc = proxyRes.headers["set-cookie"];
          if (sc) {
            proxyRes.headers["set-cookie"] = sc.map((c) =>
              c.replace(/Domain=[^;]+/gi, "Domain=.ctoup.localhost")
            );
          }
        });
      },
    },
    // Proxy backend API through Vite dev server
    "/public-api": {
      target: "http://localhost:7001",
      changeOrigin: true,
      cookieDomainRewrite: false,
      configure: (proxy, _options) => {
        proxy.on("error", (err, _req, _res) => {
          console.log("Backend API proxy error", err);
        });
        proxy.on("proxyReq", (proxyReq, req, _res) => {
          // Forward headers for CORS
          let origin = req.headers.origin || req.headers.Origin;
          if (!origin && req.headers.referer) {
            try {
              const refererUrl = new URL(req.headers.referer);
              origin = refererUrl.origin;
            } catch {}
          }
          if (origin) {
            proxyReq.setHeader("X-Forwarded-Origin", origin);
          }
        });
      },
    },
  },
}
```

### 2. Library Initialization

Initialize `core-fe-lib` and axios before any API calls. This must be called once at app startup, before creating the Vue app:

```typescript
// src/boot/kratos.ts
import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { OpenAPI } from "core-fe-lib/openapi/core";
import {
  configureKratos,
  kratosService,
  isAal2Required,
  handleAal2Error,
  useAal2Store,
} from "core-fe-lib/authentication/vue";
import { useRoute } from "vue-router";

export function initializeAuth() {
  // Set base URL from environment variable
  // If empty, use relative URLs (for Vite proxy in development)
  const baseURL = import.meta.env.VITE_HTTP_API || "";
  const kratosPublicUrl = baseURL + "/kratos";

  // Configure the shared Kratos library
  configureKratos({ publicUrl: kratosPublicUrl });

  // Set axios defaults
  axios.defaults.baseURL = baseURL;
  axios.defaults.withCredentials = true;

  // Configure OpenAPI client
  OpenAPI.BASE = ""; // axios will handle baseURL
  OpenAPI.WITH_CREDENTIALS = true;
  OpenAPI.TOKEN = async () => {
    try {
      const session = await kratosService.getSession();
      return session?.id || "";
    } catch {
      return ""; // Return empty for public endpoints
    }
  };

  // Setup axios interceptors (see below)
}
```

```typescript
// src/main.ts
import { createApp } from "vue";
import { initializeAuth } from "@/boot/kratos-api";

initializeAuth(); // MUST be called before creating the app
const app = createApp(App);
// ... rest of setup
```

## Session Management

### Session Cache

`kratosService.getSession()` is **cached in memory**. Everything below that reads
a session goes through it, so understanding this is a prerequisite for
understanding the interceptors.

#### Why it exists

`getSession()` is called from two places that run on **every single API request**
— the axios request interceptor (for `X-Tenant-ID`) and the `OpenAPI.TOKEN`
resolver (for the bearer token), both documented below. Uncached, each API call
was preceded by one or two serialized `GET /kratos/sessions/whoami` round-trips.

Measured in Sentry over 14 days before the fix: **17,850 sampled calls at 20%
sampling (~89,000 real), avg 536 ms, p95 1,767 ms — 63% of all frontend HTTP
requests and 84% of all the time the frontend spent waiting on the network.**
Roughly nine session lookups per page view. Verified after: **≤3 per page load.**

#### How it works

Two mechanisms, in `lib/authentication/core/kratos-service.ts`:

1. **In-flight de-duplication.** Concurrent callers share one promise. This alone
   collapses the burst, because the interceptor and the `OpenAPI.TOKEN` resolver
   fire microseconds apart for the same request, before any response exists to
   cache.
2. **A short TTL cache**, additionally bounded by the session's own `expires_at`,
   so a session known to have lapsed is never served.

```
SESSION_TTL_MS          = 30_000   // positive result
SESSION_NEGATIVE_TTL_MS =  2_000   // 401 / signed out
```

A **positive** entry is reusable for as long as we are willing to be wrong about
a session that died elsewhere. A **negative** entry expires fast, so a sign-in
completing by some path that forgot to invalidate is still picked up in ~2s
rather than 30s.

An already-expired `expires_at` clamps the deadline to *now* — the entry is never
cached into the past.

#### How it is updated (invalidation)

| Trigger | Mechanism |
| --- | --- |
| Any **non-GET to `/self-service/` issued through `this.client`** — sign-in, registration, AAL2 upgrade, a settings submission that rewrites traits or metadata | A response interceptor registered in the `KratosService` **constructor**. Covers every present and future call site that uses the axios client — but *only* those. See the guarantee table below. |
| `logout()` | Explicit, in a `finally` block. Logout is a **GET**, so the mutation interceptor does not fire — and it must clear even when the call *fails*, because a half-completed logout may have killed the cookie server-side. |
| `activateRecoveryLink()` and `submitRecoveryFlow()` with a token/code | Explicit. Both use raw `fetch` (browsers always follow the 303 that Kratos answers with, so `redirect: "manual"` is required), which means the axios interceptor **never sees them** — and both establish a session cookie. |
| **A 401 from any API call** | The response interceptor in `initializeAuth.ts` calls `getSession({ force: true })`. |
| Manually | `kratosService.invalidateSession()` — cheap and idempotent. When in doubt, call it. |
| Time | TTL lapse, or the session's own `expires_at`, whichever is sooner. |

`getSession({ force: true })` bypasses the cache **and re-primes it**, so every
later reader sees the refreshed value.

> **`force: true` in the 401 handler is required, not defensive.** A 401 is
> precisely the signal that whatever is cached is wrong. Re-reading the cache
> there would retry with the same dead token and 401 again — and since
> `_retry` is already set, that second failure surfaces to the caller instead of
> recovering.

#### What is actually guaranteed

Be precise about this — "it is invalidated" is three different strengths of claim.

| Claim | Strength | Depends on |
| --- | --- | --- |
| **No entry outlives `min(TTL, expires_at)`** | **Unconditional.** Staleness is bounded at 30s / 2s even if every hook below is broken or forgotten. | Nothing. It is a timestamp comparison on read. |
| **A stale entry cannot grant access** | **Unconditional.** The backend re-validates every request against Kratos; this cache only supplies a header and a token. | The backend, which does not trust the client. |
| **A mutation through `this.client` invalidates** | **Structural.** The interceptor is on the client instance, so it cannot be forgotten by a new call site. | Every mutation actually using `this.client`, and the URL containing `/self-service/`. |
| **A mutation *not* through `this.client` invalidates** | **By convention only.** Must be called explicitly. | A human remembering. This is the weak link — it was already violated twice (both recovery paths) and is now covered by tests. |

So the honest summary: **correctness does not depend on invalidation being
complete.** Invalidation makes the cache *prompt*; the TTL and the backend make
it *safe*. If you add a code path that establishes or destroys a session without
going through `this.client`, call `invalidateSession()` — and if you forget, the
failure mode is a few seconds of staleness, not an auth bypass.

**Not covered by any hook, bounded only by the TTL:**

- **Another tab** signing in or out — this cache is per-tab memory, not shared.
- **Server-side revocation** (an admin kills the session, Kratos expires it early).
- **A URL shape change** that stops matching `/self-service/` in the interceptor.

None of these can escalate privilege; each resolves within one TTL, or
immediately on the next 401.

#### A role change while the app is open

`MainAppLayout` calls `useRoleRefresh()`; an app on that layout has nothing to do.

| Trigger | What happens |
| --- | --- |
| The page gets focus or becomes visible | `refreshRoles()` re-reads the session, at most once per 30s |
| An API call answers 403 | The same; the 403 still reaches its caller at once and is not retried |
| The roles differ | The user store gets the new ones, and the menu follows |
| The current page's `meta.requiredPrivilege` is lost, or no role is left | The route is replaced by itself, so the app's own guard moves the user; a toast says why |

> Note: this changes what is shown, never what is allowed. A failed read, an
> ended session or another account's session changes nothing here.

#### Why this is safe

The cached value feeds exactly two things: the `X-Tenant-ID` header and the
bearer token. **Neither is an authorization decision.** The backend
independently re-validates every request against Kratos, so a stale entry here
cannot grant access to anything. The worst case is one request that 401s, and
the 401 handler above recovers it.

This is why a *client-side* session cache is acceptable where a *server-side*
one was rejected: a backend cache would be caching a tenant- and path-dependent
authorization **verdict**, which is a different kind of object entirely.

Two consequences worth knowing:

- **Cross-tab logout.** This tab may keep a positive entry for up to 30s after
  another tab signs out. The next request then 401s and recovers — exactly what
  already happens to any request in flight at the moment of logout.
- **Errors are not "signed out".** Only a **401** is cached as `null`. A 5xx
  propagates as a thrown error, so a backend blip cannot sign users out.

#### Tests

Do not change this code without re-running both levels — the unit tests cannot
see the interceptor wiring that caused the original bug.

```bash
# 25 unit tests: cache mechanics + auth sequences
npx vitest run core-fe-lib/lib/authentication/core/

# 3 browser tests: real interceptor, real OpenAPI.TOKEN resolver, real router
# guard. Stubs the whole network, so no backend is required.
E2E_BASE_URL=http://localhost:5173 \
  npx playwright test session-cache --project=chromium-nostate
```

The browser spec asserts a **call-count budget** (≤3 whoami per page load). It
was validated by deliberately disabling the cache and confirming it fails at 27
— a budget test that passes with the feature turned off is worthless.

### Axios Request Interceptor

Automatically adds session token and tenant context to API requests (excludes Kratos self-service flows):

```typescript
// Inside initializeAuth()
axios.interceptors.request.use(
  async (config) => {
    // Skip modifying Kratos self-service flows (they have their own CSRF tokens)
    if (
      config.url?.startsWith(kratosPublicUrl) ||
      config.url?.includes("/self-service/")
    ) {
      return config; // Don't modify Kratos flow requests
    }

    // No session header is set here, and none is needed. The
    // ory_kratos_session cookie is HttpOnly (Ory's default; nothing in infra/
    // overrides it), so document.cookie never saw it — the block that used to
    // live here could not run, and never once did. The cookie travels on its
    // own because withCredentials is set.

    try {
      // Get current Kratos session for tenant context.
      // CACHED — see "Session Cache" above. This runs on every API request, and
      // uncached it was 84% of all frontend network wait.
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
```

### Axios Response Interceptor

Handles AAL2 (MFA) challenges, session expiration, and auth flow protection:

```typescript
// Inside initializeAuth()
axios.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
      _aal2Retry?: boolean;
    };

    // Handle AAL2 errors first (MFA required)
    if (isAal2Required(error)) {
      console.log("🔐 AAL2 required error detected in interceptor");
      const aal2Store = useAal2Store();
      return handleAal2Error(error, originalRequest, aal2Store);
    }

    // Handle 401 (session expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Don't redirect during auth flows (signin, signup, recovery, etc.)
      const currentRoute = useRoute();
      const isAuthFlow = !currentRoute.matched.some(
        (record) => record.meta.requiresAuth
      );

      try {
        // Try to get fresh session
        // force: REQUIRED here — see Session Cache above. A 401 means the
        // cached value is wrong; re-reading it would retry the dead token.
        const session = await kratosService.getSession({ force: true });

        if (session?.active) {
          // No session header on the retry. session.id is the session UUID, not
          // a credential, and the backend reads X-Session-Token BEFORE the
          // cookie — so setting it here shadowed the perfectly good cookie the
          // browser had already attached, and the retry 401'd every time.
          // Re-fetching the session proves it is live; it does not produce a
          // token to send.
          const tenantID = session.identity.metadata_public?.tenant_id;
          if (tenantID) {
            originalRequest.headers["X-Tenant-ID"] = tenantID;
          }

          return axios(originalRequest);
        } else if (!isAuthFlow) {
          // Session is invalid, redirect to signin (but not during auth flows)
          console.warn("Session expired, redirecting to login");
          globalThis.location.href = "/signin";
        }
      } catch (refreshError) {
        console.error("Session refresh failed:", refreshError);
        if (!isAuthFlow) {
          globalThis.location.href = "/signin";
        }
        throw refreshError;
      }
    }

    throw error;
  }
);
```

## User State Management

### User Store

Stores logged user data and session:

```typescript
// core-fe-lib/stores/user-store.ts
export const useUserStore = defineStore("user", {
  state: () => ({
    user: null as LoggedUser | null,
    session: null as KratosSession | null,
    isLoading: false,
  }),
  getters: {
    isLogged: (state) => state.session?.active ?? false,
    isAdmin: (state) => state.user?.roles?.includes(Role.ADMIN),
    hasPrivilege: (state) => (requiredRole: Role) =>
      hasPrivilege(state.user?.roles ?? [], requiredRole),
  },
  actions: {
    setUser(user: LoggedUser | null) {
      this.user = user;
    },
    setSession(session: KratosSession | null) {
      this.session = session;
    },
  },
});
```

### Updating User State

Use the shared utility to sync user state from Kratos session:

```typescript
import { updateUserFromSession } from "core-fe-lib/authentication";

const session = await kratosService.getSession();
await updateUserFromSession(session);
```

## Authorization

### Router Guards

Route-level authorization checks:

```typescript
// src/router/index.ts
router.beforeEach(async (to, from, next) => {
  await initializeAuth(); // Load session once

  const userStore = useUserStore();

  // Redirect authenticated users from signin
  if (userStore.isLogged && to.path === "/signin") {
    return next("/");
  }

  // Check authentication requirement
  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth);
  if (!requiresAuth) {
    return next();
  }

  if (!userStore.isLogged) {
    return next(`/signin?from=${encodeURIComponent(to.fullPath)}`);
  }

  // Check tenant access (roles)
  if (!userStore.user?.roles?.length) {
    return next("/no-access");
  }

  // Check privilege level
  const requiredPrivilege = to.meta?.requiredPrivilege as Role;
  if (requiredPrivilege && !userStore.hasPrivilege(requiredPrivilege)) {
    return next("/");
  }

  next();
});
```

### Route Meta

Define auth requirements in routes:

```typescript
{
  path: "/admin",
  meta: {
    requiresAuth: true,
    requiredPrivilege: Role.ADMIN,
  },
}
```

## Multi-Factor Authentication (MFA)

### AAL2 (Authenticator Assurance Level 2)

Privileged operations require MFA verification. The system automatically prompts users when AAL2 is required.

#### Flow

1. User performs privileged action (e.g., change password)
2. Backend returns `403` with `session_aal2_required` error
3. Axios interceptor detects AAL2 requirement
4. AAL2 dialog prompts for verification (TOTP/WebAuthn/Recovery Code)
5. User verifies identity
6. Original request retries automatically

#### AAL2 Store

Manages MFA verification state:

```typescript
// core-fe-lib/authentication/stores/aal2-store.ts
export const useAal2Store = defineStore("aal2", () => {
  const state = ref<Aal2VerificationState>({
    show: false,
    flowId: null,
    availableMethods: ["totp", "webauthn", "lookup_secret"],
    selectedMethod: null,
    totpCode: "",
    error: "",
  });

  function triggerVerification(): Promise<boolean> {
    return new Promise((resolve) => {
      verificationResolve = resolve;
      state.value.show = true;
      initializeFlowFn(); // Calls useAal2().promptAal2Verification()
    });
  }

  return { state, triggerVerification, resolveVerification };
});
```

#### AAL2 Composable

Handles verification logic:

```typescript
// core-fe-lib/authentication/composables/useAal2.ts
export function useAal2() {
  const aal2Store = useAal2Store();

  async function promptAal2Verification() {
    const session = await kratosService.getSession();
    const mfaStatus = await MfaService.getMfaStatus();

    // Build available methods
    const availableMethods = [];
    if (mfaStatus.totp_enabled) availableMethods.push("totp");
    if (mfaStatus.webauthn_enabled) availableMethods.push("webauthn");
    if (mfaStatus.recovery_codes_set) availableMethods.push("lookup_secret");

    // Initialize AAL2 upgrade flow
    const flow = await kratosService.initAal2UpgradeFlow();

    aal2Store.updateState({
      flowId: flow.id,
      availableMethods,
      selectedMethod: availableMethods[0],
    });
  }

  async function submitTotpVerification() {
    await kratosService.submitLoginFlow(aal2Store.state.flowId, {
      method: "totp",
      totp_code: aal2Store.state.totpCode,
      csrf_token: aal2Store.state.csrfToken,
    });
    aal2Store.resolveVerification(true);
  }

  return {
    aal2State: aal2Store.state,
    submitTotpVerification,
    submitWebAuthnVerification,
    submitLookupVerification,
  };
}
```

### MFA Setup

Users can enable MFA methods via the `useMfa()` composable:

```typescript
// core-fe-lib/authentication/composables/useMfa.ts
export function useMfa() {
  async function setupTOTP() {
    const flow = await MfaService.initializeSettingsFlow();
    // Extract QR code and secret
    // Show setup dialog
  }

  async function setupWebAuthn() {
    // Redirect to auth subdomain for same-origin WebAuthn ceremony
    const registerUrl = buildWebAuthnRegisterUrl();
    globalThis.location.href = registerUrl;
  }

  async function performWebAuthnRegistration() {
    const flow = await MfaService.initializeSettingsFlow();
    // Extract challenge
    const credential = await navigator.credentials.create({ publicKey });
    // Submit credential to Kratos
    await kratosService.submitSettingsMethod(flow.id, "webauthn", {
      webauthn_register: JSON.stringify(credentialData),
      csrf_token: csrf,
    });
  }

  return {
    setupTOTP,
    setupWebAuthn,
    performWebAuthnRegistration,
    disableTOTP,
    disableWebAuthn,
  };
}
```

### WebAuthn Same-Origin Requirement

WebAuthn credentials are bound to the origin where they're created. To ensure credentials work across all tenant subdomains:

1. **Registration**: Redirect to `auth.ctoup.localhost/register/webauthn`
2. **Verification**: Redirect to `auth.ctoup.localhost/verify/webauthn`

Both pages perform the WebAuthn ceremony on the auth subdomain, then redirect back with `return_to` parameter.

#### URL Builders

```typescript
// core-fe-lib/authentication/utils/auth-domain.ts
export function getAuthOrigin(): string {
  const url = new URL(globalThis.location.href);
  const hostParts = url.hostname.split(".");

  // Extract base domain (e.g., ctoup.localhost)
  let baseDomain = url.hostname;
  if (hostParts.length > 2) {
    baseDomain = hostParts.slice(-2).join(".");
  }

  return `${url.protocol}//auth.${baseDomain}${url.port ? `:${url.port}` : ""}`;
}

export function buildWebAuthnRegisterUrl(returnTo?: string): string {
  const authOrigin = getAuthOrigin();
  const returnUrl = returnTo || globalThis.location.href;
  return `${authOrigin}/register/webauthn?return_to=${encodeURIComponent(returnUrl)}`;
}

export function buildWebAuthnVerifyUrl(returnTo?: string): string {
  const authOrigin = getAuthOrigin();
  const returnUrl = returnTo || globalThis.location.href;
  return `${authOrigin}/verify/webauthn?return_to=${encodeURIComponent(returnUrl)}`;
}
```

## Production Deployment

### Nginx Configuration

Proxy Kratos with CORS and origin validation, and proxy backend API:

```nginx
# Kratos public API
location /kratos/ {
    proxy_pass http://kratos:4433/;

    # Spoof headers so Kratos sees auth subdomain as origin
    proxy_set_header Host auth.yourdomain.com;
    proxy_set_header X-Forwarded-Host auth.yourdomain.com;
    proxy_set_header X-Forwarded-Proto $scheme;

    # Normalize cookies for cross-subdomain access
    proxy_cookie_domain kratos .yourdomain.com;
}

# Backend API
location /api/ {
    proxy_pass http://backend:7001/api/;
    # No proxy_set_header for X-Session-Token or X-Tenant-ID. nginx forwards
    # the client's request headers upstream by default, and the real
    # infra/nginx-template.conf in hub, lms and care carries no such line —
    # this snippet used to document one that exists in no deployment.
}
```

### Environment Variables

```bash
# Frontend
VITE_HTTP_API=https://api.yourdomain.com

# Kratos
SERVE_PUBLIC_BASE_URL=https://auth.yourdomain.com
SERVE_PUBLIC_CORS_ALLOWED_ORIGINS=https://*.yourdomain.com
COOKIES_DOMAIN=.yourdomain.com
```

## Key Concepts

- **Session Cookie**: `ory_kratos_session` cookie set by Kratos, domain
  `.ctoup.localhost`. HttpOnly, so no JavaScript can read it; it reaches the
  backend because `withCredentials` is set, not because anything copies it.
- **Session Token**: a **native** Kratos session token, obtained from
  `POST /self-service/login/api` by a non-browser client (the Android apps).
  Such a client sends it as `X-Session-Token`, and the backend presents it to
  Kratos *as a session token* rather than re-wrapping it as a cookie. The web
  front end does **not** set this header: it has no token, only the cookie.
- **Tenant Context**: `X-Tenant-ID` header derived from session metadata
- **Session Cache**: `getSession()` is memoised in memory (30s positive / 2s
  negative, capped by `expires_at`) with in-flight de-duplication. Invalidated
  by any non-GET `/self-service/` call, by `logout()`, and by a 401. See
  [Session Cache](#session-cache) — **read it before changing anything that
  reads a session**
- **AAL1**: Standard authentication (username/password)
- **AAL2**: Enhanced authentication (AAL1 + MFA)
- **Same-Origin Policy**: WebAuthn credentials bound to auth subdomain for cross-tenant compatibility
