import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { LinkButton } from "@/components/ui/button";

/** Public addresses in each language. English is at the root, Urdu under /ur. */
export function useSitePath() {
  const locale = useLocale();
  return (path: string) => (locale === "ur" ? `/ur${path === "/" ? "" : path}` : path);
}

/** The top and bottom of every public page. `path` is this page's English address. */
export function SiteFrame({ path, children }: { path: string; children: React.ReactNode }) {
  const t = useTranslations("Home");
  const to = useSitePath();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex min-h-18 max-w-6xl items-center gap-x-6 px-5 sm:px-8">
          <Link href={to("/")} className="rounded-lg">
            <Logo className="h-7 sm:h-9" />
          </Link>
          <nav aria-label={t("navFeatures")} className="hidden gap-6 font-medium lg:flex">
            {(["features", "safety", "price", "questions"] as const).map((id) => (
              <a key={id} href={`${to("/")}#${id}`} className="hover:underline hover:underline-offset-4">
                {t(id === "features" ? "navFeatures" : id === "safety" ? "navSafety" : id === "price" ? "navPrice" : "navQuestions")}
              </a>
            ))}
            <Link href={to("/android")} className="hover:underline hover:underline-offset-4">
              {t("navApp")}
            </Link>
          </nav>
          <div className="ms-auto flex items-center gap-2 sm:gap-3">
            <LanguageSwitch pages={{ en: path, ur: `/ur${path === "/" ? "" : path}` }} />
            <LinkButton href="/login" look="quiet" size="small" className="max-sm:hidden">
              {t("signIn")}
            </LinkButton>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-8 sm:px-8">
          <Logo />
          <nav className="flex flex-wrap gap-x-6">
            <Link href={to("/android")} className="flex min-h-11 items-center underline-offset-4 hover:underline">
              {t("navApp")}
            </Link>
            {(["terms", "privacy"] as const).map((page) => (
              <Link key={page} href={to(`/${page}`)} className="flex min-h-11 items-center underline-offset-4 hover:underline">
                {t(page)}
              </Link>
            ))}
            <Link href="/login" className="flex min-h-11 items-center underline-offset-4 hover:underline">
              {t("signIn")}
            </Link>
          </nav>
          <PoweredBy />
        </div>
      </footer>
    </>
  );
}
