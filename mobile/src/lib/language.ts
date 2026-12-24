import { reloadAppAsync } from "expo";
import { getLocales } from "expo-localization";
import * as SecureStore from "expo-secure-store";
import { I18nManager } from "react-native";
import { toLocale, type Locale } from "@/i18n/locales";
import { messagesFor } from "@/messages";

/** The language of the app. Changing it starts the app again, because the whole screen turns around. */
export const locale: Locale = toLocale(SecureStore.getItem("language") ?? getLocales()[0]?.languageCode ?? undefined);
export const isUrdu = locale === "ur";
export const messages = messagesFor(locale);

/** Android remembers the direction from the last start. True when it is already right. */
export const directionIsRight = I18nManager.isRTL === isUrdu;

export function turnScreen(toUrdu = isUrdu): Promise<void> {
  I18nManager.allowRTL(toUrdu);
  I18nManager.forceRTL(toUrdu);
  return reloadAppAsync();
}

export function changeLanguage(next: Locale): Promise<void> {
  SecureStore.setItem("language", next);
  return turnScreen(next === "ur");
}
