import { watch } from "vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import { useAppStore } from "../stores/app-store";
import { useLocaleSwitch } from "./useLocaleSwitch";

/**
 * Applies the theme and language saved on the profile once a user is known:
 * the server's value wins over this browser's. A language the app does not
 * ship is ignored.
 */
export function useSavedPreferences(userId: () => string | undefined) {
  const appStore = useAppStore();
  const { locale, localeOptions, switchLocale } = useLocaleSwitch();
  watch(
    userId,
    async (id) => {
      if (!id) return;
      const profile = await DefaultService.getMeProfile().catch(
        () => undefined
      );
      if (profile?.theme && profile.theme !== appStore.themePreference) {
        await appStore.setThemePreference(profile.theme, { save: false });
      }
      const lang = profile?.locale;
      if (
        lang &&
        lang !== locale.value &&
        localeOptions.some((option) => option.value === lang)
      ) {
        await switchLocale(lang, { save: false });
      }
    },
    { immediate: true }
  );
}
