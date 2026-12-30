/**
 * Update user store from Kratos session (Vue/Pinia specific)
 */

import { type KratosSession } from "../core/kratos-service";
import { ssoSignOut } from "../core/sso";
import { useUserStore } from "core-fe-lib/stores/user-store";
import type { LoggedUser } from "core-fe-lib/models/logged-user";

/** The global roles plus the ones held in the current tenant. */
export async function rolesFromSession(
  session: KratosSession
): Promise<string[]> {
  const { useTenantStore } = await import("core-fe-lib/stores/tenant-store");
  const tenantId = useTenantStore().tenant?.tenant_id;
  const metadata = session.identity.metadata_public;
  const tenantRoles = tenantId
    ? metadata?.tenant_memberships?.find(
        (membership: { tenant_id: string; roles: string[] }) =>
          membership.tenant_id === tenantId
      )?.roles
    : undefined;
  return [
    ...new Set([...(metadata?.global_roles ?? []), ...(tenantRoles ?? [])]),
  ];
}

export async function updateUserFromSession(
  kratosSession: KratosSession | null
) {
  const userStore = useUserStore();

  if (!kratosSession) {
    userStore.setUser(null);
    userStore.setSession(null);
    return;
  }

  userStore.setSession(kratosSession);
  ssoSignOut.forget();

  const roles = await rolesFromSession(kratosSession);

  const user: LoggedUser = {
    id: kratosSession.identity.id,
    uid: kratosSession.identity.id,
    email: kratosSession.identity.traits.email,
    name: kratosSession.identity.traits.name || "",
    roles: roles,
  } as LoggedUser;

  if (roles.length === 0) {
    console.warn("⚠️  No roles found. User may not have proper permissions.");
  }

  // Set user immediately so name/roles are available before profile fetch
  userStore.setUser(user);

  // Fetch is_reseller from profile endpoint (derived from auth claims server-side)
  try {
    const { DefaultService } = await import("core-fe-lib/openapi/core");
    const profile = await DefaultService.getMeProfile();
    userStore.setUser({
      ...userStore.user!,
      name: profile.name || user.name,
      isReseller: profile.is_reseller ?? false,
      isActingReseller: profile.is_acting_reseller ?? false,
    });
  } catch {
    userStore.setUser({
      ...userStore.user!,
      isReseller: false,
      isActingReseller: false,
    });
  }
}
