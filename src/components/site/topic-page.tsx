import type { Metadata } from "next";
import { NextIntlClientProvider, useLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Tool } from "@/components/tools";
import type { Locale } from "@/i18n/locales";
import { articleData, breadcrumbData, organizationData, softwareData, toolData } from "@/lib/search-data";
import { addressIn, languageTags, pageAt, pictureOf, siteMetadata, type SiteLanguage } from "@/lib/site";
import { messagesFor } from "@/messages";
import { hubFor, readNext, topicFor, type Topic, type TopicKey } from "@/messages/topics";
import { romanPages, romanWords, type RomanName } from "@/messages/topics/roman";
import { helpWhatsapp } from "@/server/help";
import { startOf, writeDate } from "@/shared/dates";
import { Breadcrumbs } from "./breadcrumbs";
import { Ending } from "./ending";
import { linkTo, PageLinks, type PageLink } from "./page-links";
import { PhoneShot } from "./phone-shot";
import { Questions } from "./questions";
import { SiteFrame } from "./site-frame";
import { Start } from "./start";
import { StructuredData } from "./structured-data";
import { heading, wide } from "./style";
import { TopicPart } from "./topic-part";

export function topicMetadata(locale: Locale, topic: TopicKey): Metadata {
  const { path, title, description } = topicFor(locale, topic);
  return siteMetadata(locale, path, title, description, pictureOf(locale, path));
}

/** A public page about one thing, such as a kind of shop, a free tool or a guide. The words are in src/messages/topics. */
export async function TopicPage({ locale, topic }: { locale: Locale; topic: TopicKey }) {
  setRequestLocale(locale);
  const more = readNext(topic).map((key) => linkTo(locale, key));
  return <Content page={topicFor(locale, topic)} language={locale} more={more} whatsapp={await helpWhatsapp()} />;
}

export function romanMetadata(name: RomanName): Metadata {
  const { path, title, description } = romanPages[name];
  return siteMetadata("roman", path, title, description, pictureOf("roman", path));
}

/** The same kind of page in Urdu written with English letters. */
export async function RomanPage({ name }: { name: RomanName }) {
  setRequestLocale("en");
  const others = Object.entries(romanPages).filter(([key]) => key !== name);
  const more = others.map(([, page]) => ({ href: addressIn("roman", page.path), name: page.name, short: page.short }));
  return <Content page={romanPages[name]} language="roman" more={more} whatsapp={await helpWhatsapp()} />;
}

type ContentProps = { page: Topic<string>; language: SiteLanguage; more: PageLink[]; whatsapp: string | null };

function Content({ page, language, more, whatsapp }: ContentProps) {
  const t = useTranslations("Home");
  const tAndroid = useTranslations("Android");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const { kind, path, name, headline, answer, description, picture, tool, parts, questions } = page;
  const words = language === "roman" ? romanWords : { questionsTitle: t("questionsTitle"), moreTitle: t("moreTitle"), lastTitle: t("lastTitle"), lastText: t("lastText") };

  const address = addressIn(language, path);
  const trail = [{ name: tCommon("name"), path: addressIn(language === "roman" ? "roman" : locale, "/") }];
  if (language !== "roman" && (kind === "tool" || kind === "guide")) trail.push({ name: hubFor(locale, kind).name, path: addressIn(locale, hubFor(locale, kind).path) });
  if (path !== "/") trail.push({ name, path: address });

  const facts = { headline, description, address, language: languageTags[language] };
  const { changed, ...addresses } = pageAt(path);

  return (
    <SiteFrame path={path} isRoman={language === "roman"}>
      <StructuredData
        data={[
          ...(trail.length > 1 ? [breadcrumbData(trail)] : []),
          ...(path === "/about" ? [organizationData(whatsapp)] : []),
          ...(path === "/pricing" ? [softwareData(description)] : []),
          ...(kind === "tool" ? [toolData(facts)] : []),
          ...(kind === "guide" ? [articleData({ ...facts, changed, picture: pictureOf(language, path) })] : []),
        ]}
      />
      <main lang={languageTags[language]}>
        <section className="overflow-hidden border-b border-line bg-cream-fade">
          <div className={`${wide} ${picture ? "grid items-center gap-x-14 gap-y-12 lg:grid-cols-[1.6fr_1fr]" : ""} pt-8`}>
            <div className={picture ? "lg:pb-16" : "pb-10"}>
              {trail.length > 1 && <Breadcrumbs trail={trail} />}
              <h1 className="mt-4 text-3xl font-semibold text-balance rtl:mt-8">{headline}</h1>
              <p className={`max-w-3xl ${tool ? "mt-4 text-lg" : "mt-5 text-xl"}`}>{answer}</p>
              {kind === "guide" && <p className="mt-4 text-sm">{t("updated", { date: writeDate(startOf(changed), locale) })}</p>}
              {language !== "roman" && "roman" in addresses && (
                <a href={addresses.roman} hrefLang="ur-Latn" className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {t("inRoman")}
                </a>
              )}
              {picture && <Start whatsapp={whatsapp} onCream />}
            </div>
            {picture && (
              <div className="-mb-32 flex justify-center">
                <PhoneShot screen={picture} label={tAndroid(picture)} isFirst className="w-60" />
              </div>
            )}
          </div>
          {tool && (
            <div className={`${wide} pb-14`}>
              <NextIntlClientProvider messages={messagesFor(locale, ["Tools"])}>
                <Tool name={tool} language={language} />
              </NextIntlClientProvider>
            </div>
          )}
        </section>

        <div className={`${wide} divide-y divide-line`}>
          {parts.map((part) => (
            <TopicPart key={part.title} part={part} />
          ))}
        </div>

        <Questions title={words.questionsTitle} questions={questions} />

        <section className={`${wide} py-16 lg:py-24`}>
          <h2 className={`${heading} mb-8`}>{words.moreTitle}</h2>
          <PageLinks pages={more} className="sm:grid-cols-2" />
        </section>

        <Ending title={words.lastTitle} text={words.lastText} whatsapp={whatsapp} />
      </main>
    </SiteFrame>
  );
}
