import { MeService } from "../../openapi/core/services/MeService";
import type { MePreferences } from "../../openapi/core/models/MePreferences";
import { useUserStore } from "../../stores/user-store";

/**
 * Saves a signed-in user's theme or language on their profile, so it follows
 * them to other devices (office#908). Best effort: the choice already holds in
 * this browser. Signed out, nothing is sent.
 */
export function savePreferences(preferences: MePreferences) {
  if (!useUserStore().isLogged) return;
  MeService.updateMePreferences(preferences).catch(() => {
    // kept in this browser; the next choice tries again
  });
}
