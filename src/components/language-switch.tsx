"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { localeCookie, locales, type Locale } from "@/i18n/locales";

const names: Record<Locale, string> = { en: "English", ur: "اردو" };
const oneYear = 60 * 60 * 24 * 365;

function remember(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=${oneYear}; samesite=lax`;
}

/**
 * English | اردو. Public pages pass `pages`, because each language has its own
 * address there. Inside the app the same page reloads in the new language.
 */
export function LanguageSwitch({ pages }: { pages?: Record<Locale, string> }) {
  const t = useTranslations("Common");
  const current = useLocale();
  const router = useRouter();

  return (
    <div role="group" aria-label={t("language")} dir="ltr" className="inline-flex rounded-lg border border-line bg-surface p-1">
      {locales.map((locale) => {
        const isCurrent = locale === current;
        const props = {
          lang: locale,
          className: [
            "inline-flex min-h-10 items-center justify-center rounded-md px-3 text-sm font-medium sm:min-w-20",
            isCurrent ? "bg-ink text-white" : "text-soft hover:text-ink",
            locale === "ur" && current === "en" ? "font-urdu-system" : "",
          ].join(" "),
          children: names[locale],
        };
        return pages ? (
          <Link key={locale} href={pages[locale]} hrefLang={locale} prefetch={false} aria-current={isCurrent || undefined} onClick={() => remember(locale)} {...props} />
        ) : (
          <button
            key={locale}
            type="button"
            aria-pressed={isCurrent}
            onClick={() => {
              remember(locale);
              router.refresh();
            }}
            {...props}
          />
        );
      })}
    </div>
  );
}
