import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { messagesFor } from "@/messages";
import { localeCookie, toLocale } from "./locales";

/** Public pages set their language from the URL. Inside the app it comes from the cookie. */
export default getRequestConfig(async ({ requestLocale }) => {
  const locale = toLocale((await requestLocale) ?? (await cookies()).get(localeCookie)?.value);
  return { locale, timeZone: "Asia/Karachi", messages: messagesFor(locale) };
});
