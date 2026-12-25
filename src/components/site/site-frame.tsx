import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { LinkButton } from "@/components/ui/button";
import { urduPath } from "@/lib/public-pages";
import { topicFor, topicKeys } from "@/messages/topics";

/** Public addresses in each language. English is at the root, Urdu under /ur. */
export function useSitePath() {
  const locale = useLocale();
  return (path: string) => (locale === "ur" ? urduPath(path) : path);
}

/** The top and bottom of every public page. `path` is this page's English address. */
export function SiteFrame({ path, children }: { path: string; children: React.ReactNode }) {
  const t = useTranslations("Home");
  const locale = useLocale();
  const to = useSitePath();
  const links = [
    ...topicKeys.map((key) => topicFor(locale, key)).map((topic) => [to(topic.path), topic.name] as const),
    [to("/android"), t("navApp")] as const,
    [to("/terms"), t("terms")] as const,
    [to("/privacy"), t("privacy")] as const,
    ["/login", t("signIn")] as const,
  ];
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
            <LanguageSwitch pages={{ en: path, ur: urduPath(path) }} />
            <LinkButton href="/login" look="quiet" size="small" className="max-sm:hidden">
              {t("signIn")}
            </LinkButton>
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-6 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_2.5fr]">
          <div>
            <Logo />
            <PoweredBy />
          </div>
          <nav className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {links.map(([href, name]) => (
              <Link key={href} href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">
                {name}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
