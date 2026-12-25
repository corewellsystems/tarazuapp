import { CaretRightIcon, CheckIcon, XIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { useLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";
import type { Locale } from "@/i18n/locales";
import { breadcrumbData, organizationData, softwareData } from "@/lib/search-data";
import { siteMetadata } from "@/lib/site";
import { topicFor, topicKeys, type TopicKey, type TopicPart } from "@/messages/topics";
import { helpWhatsapp } from "@/server/help";
import { PhoneShot } from "./phone-shot";
import { PlanTable } from "./plan-table";
import { Questions } from "./questions";
import { SiteFrame, useSitePath } from "./site-frame";
import { Start } from "./start";
import { StructuredData } from "./structured-data";
import { heading, wide } from "./style";
import { TopicLinks } from "./topic-links";

export function topicMetadata(locale: Locale, topic: TopicKey): Metadata {
  const { path, title, description } = topicFor(locale, topic);
  return siteMetadata(locale, path, title, description);
}

/** A public page about one thing, such as a kind of shop. The words are in src/messages/topics. */
export async function TopicPage({ locale, topic }: { locale: Locale; topic: TopicKey }) {
  setRequestLocale(locale);
  return <Content topic={topic} whatsapp={await helpWhatsapp()} />;
}

function Content({ topic, whatsapp }: { topic: TopicKey; whatsapp: string | null }) {
  const t = useTranslations("Home");
  const tAndroid = useTranslations("Android");
  const tCommon = useTranslations("Common");
  const to = useSitePath();
  const { path, name, headline, answer, description, picture, parts, questions } = topicFor(useLocale(), topic);
  const trail = breadcrumbData([
    { name: tCommon("name"), path: to("/") },
    { name, path: to(path) },
  ]);
  return (
    <SiteFrame path={path}>
      <StructuredData data={[trail, ...(topic === "about" ? [organizationData(whatsapp)] : []), ...(topic === "pricing" ? [softwareData(description)] : [])]} />
      <main>
        <section className="overflow-hidden border-b border-line bg-cream-fade">
          <div className={`${wide} grid items-center gap-x-14 gap-y-12 pt-8 lg:grid-cols-[1.6fr_1fr]`}>
            <div className="lg:pb-16">
              <nav aria-label={name} className="flex items-center gap-2 text-sm">
                <Link href={to("/")} className="flex min-h-11 items-center underline underline-offset-4">
                  {tCommon("name")}
                </Link>
                <CaretRightIcon size={14} className="shrink-0 rtl:-scale-x-100" />
                <span aria-current="page">{name}</span>
              </nav>
              <h1 className="mt-4 text-3xl font-semibold text-balance">{headline}</h1>
              <p className="mt-5 max-w-2xl text-xl">{answer}</p>
              <Start whatsapp={whatsapp} onCream />
            </div>
            <div className="-mb-32 flex justify-center">
              <PhoneShot screen={picture} label={tAndroid(picture)} isFirst className="w-60" />
            </div>
          </div>
        </section>

        <div className={`${wide} divide-y divide-line`}>
          {parts.map((part) => (
            <Part key={part.title} part={part} />
          ))}
        </div>

        <Questions title={t("questionsTitle")} questions={questions} />
        <TopicLinks title={t("moreTitle")} topics={topicKeys.filter((key) => key !== topic).slice(0, 4)} />

        <section className="border-t border-line bg-cream-fade">
          <div className={`${wide} py-16`}>
            <h2 className={`${heading} max-w-xl`}>{t("lastTitle")}</h2>
            <Start whatsapp={whatsapp} onCream />
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}

function Part({ part: { title, text, steps, points, limits, rows, withPlans } }: { part: TopicPart<string> }) {
  return (
    <section className={`grid gap-x-14 gap-y-6 py-14 lg:py-20 ${withPlans ? "" : "lg:grid-cols-[1fr_1.6fr]"}`}>
      <h2 className={heading}>{title}</h2>
      <div className="space-y-6 text-lg">
        {text && <p className="max-w-2xl">{text}</p>}
        {steps && (
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full cream-box font-semibold">{index + 1}</span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        )}
        {points && (
          <ul className="space-y-3">
            {points.map((point) => (
              <li key={point} className="flex gap-3">
                <CheckIcon size={20} weight="bold" className="mt-1.5 shrink-0 text-paid" />
                {point}
              </li>
            ))}
          </ul>
        )}
        {limits && (
          <ul className="space-y-3">
            {limits.map((limit) => (
              <li key={limit} className="flex gap-3">
                <XIcon size={20} weight="bold" className="mt-1.5 shrink-0 text-owed" />
                {limit}
              </li>
            ))}
          </ul>
        )}
        {rows && (
          <dl className="border-t border-line-strong">
            {rows.map(([name, value]) => (
              <div key={name} className="grid gap-x-8 gap-y-1 border-b border-line-strong py-4 sm:grid-cols-[1fr_1.5fr]">
                <dt className="font-semibold">{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {withPlans && <PlanTable />}
      </div>
    </section>
  );
}
