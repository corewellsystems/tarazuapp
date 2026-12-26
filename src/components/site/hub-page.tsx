import type { Metadata } from "next";
import { useLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { breadcrumbData } from "@/lib/search-data";
import { addressIn, pictureOf, siteMetadata } from "@/lib/site";
import { hubFor, topicsOf, type HubKind } from "@/messages/topics";
import { helpWhatsapp } from "@/server/help";
import { Breadcrumbs } from "./breadcrumbs";
import { Ending } from "./ending";
import { TopicLinks } from "./page-links";
import { SiteFrame } from "./site-frame";
import { StructuredData } from "./structured-data";
import { wide } from "./style";

export function hubMetadata(locale: Locale, kind: HubKind): Metadata {
  const { path, title, description } = hubFor(locale, kind);
  return siteMetadata(locale, path, title, description, pictureOf(locale, path));
}

/** All free tools, or all guides, with one line about each. */
export async function HubPage({ locale, kind }: { locale: Locale; kind: HubKind }) {
  setRequestLocale(locale);
  return <Content kind={kind} whatsapp={await helpWhatsapp()} />;
}

function Content({ kind, whatsapp }: { kind: HubKind; whatsapp: string | null }) {
  const t = useTranslations("Home");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const { path, name, headline, answer } = hubFor(locale, kind);
  const trail = [
    { name: tCommon("name"), path: addressIn(locale, "/") },
    { name, path: addressIn(locale, path) },
  ];
  return (
    <SiteFrame path={path}>
      <StructuredData data={[breadcrumbData(trail)]} />
      <main>
        <section className="border-b border-line bg-cream-fade">
          <div className={`${wide} pt-8 pb-14`}>
            <Breadcrumbs trail={trail} />
            <h1 className="mt-4 text-3xl font-semibold text-balance rtl:mt-8">{headline}</h1>
            <p className="mt-5 max-w-3xl text-xl">{answer}</p>
          </div>
        </section>
        <section className={`${wide} py-14`}>
          <TopicLinks topics={topicsOf(kind)} className="sm:grid-cols-2 lg:grid-cols-3" />
        </section>
        <Ending title={t("lastTitle")} text={t("lastText")} whatsapp={whatsapp} />
      </main>
    </SiteFrame>
  );
}
