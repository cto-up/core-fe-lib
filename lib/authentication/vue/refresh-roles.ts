import { kratosService } from "../core/kratos-service";
import { useUserStore } from "core-fe-lib/stores/user-store";
import { rolesFromSession, updateUserFromSession } from "./kratos-update-user";

export const ROLE_REFRESH_INTERVAL_MS = 30_000;

// The page load that evaluates this module reads the session itself.
let readAt = Date.now();

/**
 * Re-reads the session; true when the user's roles changed, and then the store
 * has the new ones. At most one read per interval, whatever asks.
 *
 * Only ever about what is shown: the backend decides access on every request.
 * A failed read, a signed-out session or another account's session changes
 * nothing here; the 401 handler owns those.
 */
export async function refreshRoles(): Promise<boolean> {
  const userStore = useUserStore();
  const user = userStore.user;
  if (!user || Date.now() - readAt < ROLE_REFRESH_INTERVAL_MS) return false;
  readAt = Date.now();

  const session = await kratosService
    .getSession({ force: true })
    .catch(() => null);
  if (!session?.active || session.identity.id !== user.id) return false;

  const roles = await rolesFromSession(session);
  const held = user.roles ?? [];
  if (roles.length === held.length && roles.every((r) => held.includes(r)))
    return false;

  await updateUserFromSession(session);
  return true;
}
