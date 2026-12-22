import { NextIntlClientProvider } from "next-intl";
import { latin, urdu } from "@/app/fonts";
import { directionOf, type Locale } from "@/i18n/locales";
import { messagesFor, type Area } from "@/messages";

/**
 * The html and body shared by the English, Urdu and app layouts. Public pages
 * name their text areas, so visitors do not download the whole app's texts.
 */
export function RootShell(props: { locale: Locale; areas?: Area[]; children: React.ReactNode }) {
  const { locale, areas, children } = props;
  return (
    <html lang={locale} dir={directionOf(locale)} className={`${latin.variable} ${urdu.variable}`}>
      <body>
        <NextIntlClientProvider messages={messagesFor(locale, areas)}>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
