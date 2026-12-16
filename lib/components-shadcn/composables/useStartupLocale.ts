import { getDefaultLocale } from "../i18n/supported-locales";
import { useLocaleSwitch } from "./useLocaleSwitch";

/**
 * Applies the stored or browser locale at startup. Called by whatever language
 * control stays mounted: the bar's LanguageSwitcher, or the navbar itself when
 * the choice lives in the avatar menu, which mounts only when opened.
 */
export function useStartupLocale() {
  const { locale, loadLocale, initialLocale } = useLocaleSwitch();
  const startLocale = initialLocale();
  if (startLocale !== getDefaultLocale()) {
    void loadLocale(startLocale);
  } else {
    locale.value = startLocale;
  }
}
