import { useLocale, useTranslations } from "next-intl";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { LinkButton } from "@/components/ui/button";
import { urduPath } from "@/lib/public-pages";
import { countedPages } from "@/lib/visit-tracking";
import { hubFor, topicFor, topicsOf, type Topic } from "@/messages/topics";
import { useSitePath } from "./site-path";
import { VisitTracking } from "./visit-tracking";

type FrameProps = {
  /** This page's English address. */
  path: string;
  /** The page is in Urdu with English letters, so it is neither of the two languages of the switch. */
  isRoman?: boolean;
  children: React.ReactNode;
};

/**
 * The top and bottom of every public page. Links between public pages are plain
 * ones, so each page starts afresh and brings no visit counter from the page before.
 */
export function SiteFrame({ path, isRoman = false, children }: FrameProps) {
  const t = useTranslations("Home");
  const locale = useLocale();
  const to = useSitePath();
  const [tools, guides] = [hubFor(locale, "tool"), hubFor(locale, "guide")];
  const menu = [
    [`${to("/")}#features`, t("navFeatures")],
    [to("/pricing"), t("navPrice")],
    [to(tools.path), tools.name],
    [to(guides.path), guides.name],
    [to("/android"), t("navApp")],
  ] as const;
  return (
    <>
      <header className="z-30 border-b border-line bg-canvas/95 backdrop-blur lg:sticky lg:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-5 pt-3.5 sm:px-8 lg:min-h-18 lg:py-0">
          <a href={to("/")} className="rounded-lg">
            <Logo className="h-7 sm:h-9" />
          </a>
          <nav aria-label={t("menu")} className="flex gap-6 overflow-x-auto font-medium max-lg:order-last max-lg:w-full">
            {menu.map(([href, name]) => (
              <a key={href} href={href} className="flex min-h-12 shrink-0 items-center hover:underline hover:underline-offset-4">
                {name}
              </a>
            ))}
            <a href="/login" className="flex min-h-12 shrink-0 items-center font-semibold sm:hidden">
              {t("signIn")}
            </a>
          </nav>
          <div className="ms-auto flex items-center gap-2 sm:gap-3">
            <LanguageSwitch pages={{ en: path, ur: urduPath(path) }} isNeither={isRoman} />
            <LinkButton href="/login" look="quiet" size="small" className="max-sm:hidden">
              {t("signIn")}
            </LinkButton>
          </div>
        </div>
      </header>
      {children}
      <SiteFooter />
      {countedPages.includes(to(path)) && <VisitTracking />}
    </>
  );
}

function SiteFooter() {
  const t = useTranslations("Home");
  const locale = useLocale();
  const to = useSitePath();
  const pagesOf = (kind: Topic["kind"]) => topicsOf(kind).map((key) => topicFor(locale, key)).map(({ path, name }) => [to(path), name] as const);
  const groups = [
    [t("forShops"), [...pagesOf("product"), [to("/android"), t("navApp")] as const]],
    [hubFor(locale, "tool").name, pagesOf("tool")],
    [hubFor(locale, "guide").name, [...pagesOf("guide"), ["/roman-urdu", "Roman Urdu"] as const]],
    [t("aboutUs"), [...pagesOf("company"), [to("/terms"), t("terms")] as const, [to("/privacy"), t("privacy")] as const, ["/login", t("signIn")] as const]],
  ] as const;
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
          <Logo />
          <PoweredBy />
        </div>
        <div className="grid gap-x-8 gap-y-8 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <h2 className="mb-1 font-semibold">{title}</h2>
              <ul>
                {links.map(([href, name]) => (
                  <li key={href}>
                    <a href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline sm:min-h-10">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
