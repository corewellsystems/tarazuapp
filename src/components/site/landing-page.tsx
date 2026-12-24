import { ShieldCheckIcon } from "@phosphor-icons/react/ssr";
import { useLocale, useTranslations } from "next-intl";
import { Receipt } from "@/components/receipt/receipt";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { BalanceBeam } from "@/components/balance-beam";
import { LinkButton } from "@/components/ui/button";
import { Money } from "@/components/ui/money";
import { messagesFor } from "@/messages";
import type { Locale } from "@/i18n/locales";
import { trialDays } from "@/shared/plans";
import { LiveBill } from "./live-bill";
import { Plans } from "./plans";
import { Safety } from "./safety";
import { SiteFrame } from "./site-frame";
import { questionNumbers, StructuredData } from "./structured-data";

const wide = "mx-auto max-w-6xl px-5 sm:px-8";
const heading = "text-[clamp(1.75rem,4vw,2.75rem)] leading-(--leading-title) font-semibold text-balance";

/** The front page. The first thing a shopkeeper sees is a bill that works. */
export function LandingPage({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations("Home");
  return (
    <SiteFrame path="/">
      <StructuredData />
      <main>
        <section className={`${wide} grid items-center gap-x-14 gap-y-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20`}>
          <div>
            <h1 className="text-3xl font-semibold text-balance">{t("headline")}</h1>
            <p className="mt-5 max-w-lg text-xl text-soft">{t("text")}</p>
            <Start whatsapp={whatsapp} />
          </div>
          <div>
            <LiveBill />
            <p className="mt-3 text-center text-sm text-soft">{t("tryIt")}</p>
          </div>
        </section>

        <Problems />
        <Steps />
        <Features />
        <BothLanguages />

        <Safety />

        <section id="price" className={`${wide} scroll-mt-20 py-16 lg:py-24`}>
          <h2 className={heading}>{t("priceTitle")}</h2>
          <p className="mt-2 mb-6 text-lg text-soft">{t("priceText", { days: trialDays })}</p>
          <Plans />
        </section>

        <Questions />

        <section className="border-t border-line bg-cream-fade">
          <div className={`${wide} flex flex-wrap items-center justify-between gap-10 py-16`}>
            <div className="max-w-xl">
              <h2 className={heading}>{t("lastTitle")}</h2>
              <Start whatsapp={whatsapp} onCream />
            </div>
            <BalanceBeam total={1} paid={1} className="w-64 max-sm:hidden" />
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}

function Start({ whatsapp, onCream = false }: { whatsapp: string | null; onCream?: boolean }) {
  const t = useTranslations("Home");
  return (
    <>
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton href="/signup" look={onCream ? "dark" : "main"} className="min-h-14 px-7 text-lg">
          {t("start")}
        </LinkButton>
        {whatsapp && (
          <LinkButton href={`https://wa.me/${whatsapp}`} className="min-h-14 px-6 text-lg">
            {t("askWhatsapp")}
          </LinkButton>
        )}
      </div>
      <p className={`mt-3 ${onCream ? "" : "text-soft"}`}>{t("noCard", { days: trialDays })}</p>
      {!onCream && (
        <a href="#safety" className="mt-1 inline-flex min-h-11 items-center gap-2 text-paid underline-offset-4 hover:underline">
          <ShieldCheckIcon size={22} className="shrink-0" />
          {t("safeLine")}
        </a>
      )}
    </>
  );
}

/** Set like a page of the paper register: ruled lines, with the old way crossed out. */
function Problems() {
  const t = useTranslations("Home");
  return (
    <section className="border-y border-line bg-surface">
      <div className={`${wide} py-16 lg:py-24`}>
        <h2 className={heading}>{t("problemsTitle")}</h2>
        <dl className="mt-8 border-t-2 border-owed/60">
          {([1, 2, 3, 4] as const).map((number) => (
            <div key={number} className="grid gap-x-10 gap-y-1 border-b border-line-strong py-5 md:grid-cols-2">
              <dt className="text-lg text-soft">{t(`problem${number}`)}</dt>
              <dd className="text-lg font-semibold md:border-s-2 md:border-owed/60 md:ps-10">{t(`answer${number}`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Steps() {
  const t = useTranslations("Home");
  const tSale = useTranslations("Bill");
  return (
    <section className={`${wide} py-16 lg:py-24`}>
      <h2 className={heading}>{t("stepsTitle")}</h2>
      <ol className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3">
        <Step number={1} title={t("step1")} text={t("step1Text")}>
          <div className="grid w-full grid-cols-2 gap-2.5">
            {(
              [
                ["itemRice", 32_000],
                ["itemOil", 54_500],
                ["itemTea", 48_000],
              ] as const
            ).map(([item, price], index) => (
              <div key={item} className={`flex min-h-20 flex-col justify-between rounded-2xl border bg-surface p-3 text-sm ${index === 1 ? "border-ink bg-cream-fade" : "border-line"}`}>
                <span className="font-medium">{t(item)}</span>
                <Money paisa={price} className="font-semibold" />
              </div>
            ))}
          </div>
        </Step>
        <Step number={2} title={t("step2")} text={t("step2Text")}>
          <div className="w-full space-y-2.5">
            <div className="flex items-baseline justify-between px-1">
              <span className="font-semibold">{tSale("total")}</span>
              <Money paisa={54_500} className="text-2xl font-bold" />
            </div>
            <div className="grid min-h-14 place-items-center rounded-xl cream-box text-lg font-semibold">
              <span>
                {tSale("cash")} <Money paisa={54_500} />
              </span>
            </div>
          </div>
        </Step>
        <Step number={3} title={t("step3")} text={t("step3Text")}>
          <SampleReceipt locale={useLocale()} isShort />
        </Step>
      </ol>
    </section>
  );
}

function Step(props: { number: number; title: string; text: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col">
      <div aria-hidden className="flex h-60 items-center justify-center overflow-hidden rounded-3xl border border-line bg-canvas p-5">
        {props.children}
      </div>
      <h3 className="mt-4 text-xl font-semibold">
        {props.number}. {props.title}
      </h3>
      <p className="text-soft">{props.text}</p>
    </li>
  );
}

/** The real receipt component, with sample items. */
function SampleReceipt({ locale, isShort = false }: { locale: Locale; isShort?: boolean }) {
  const words = messagesFor(locale, ["Home"]).Home;
  const english = messagesFor("en", ["Home"]).Home;
  const line = (key: "itemRice" | "itemOil" | "itemTea", unit: string, quantity: number, unitPrice: number) => ({
    name: english[key],
    nameUr: words[key],
    pack: null,
    unit,
    quantity,
    unitPrice,
    gross: (unitPrice * quantity) / 1000,
    discount: 0,
  });
  const data: ReceiptData = {
    number: "A1-00042",
    isOffline: false,
    isCancelled: false,
    soldAt: "2026-12-20T11:30:00Z",
    branch: { name: "Main", address: null, phone: null },
    person: null,
    customer: null,
    lines: [line("itemRice", "kg", 1500, 32_000), ...(isShort ? [] : [line("itemOil", "piece", 1000, 54_500), line("itemTea", "piece", 1000, 48_000)])],
    subtotal: isShort ? 48_000 : 150_500,
    discount: 0,
    tax: 0,
    charges: 0,
    roundOff: 0,
    grandTotal: isShort ? 48_000 : 150_500,
    payments: isShort ? [] : [{ method: locale === "ur" ? "نقد" : "Cash", amount: 200_000 }],
    change: isShort ? 0 : 49_500,
    onKhata: 0,
    khataBalance: null,
    dueOn: null,
    note: null,
  };
  return (
    <div className="rounded-sm bg-white p-4 shadow-raised">
      <Receipt
        data={data}
        business={{
          id: "",
          code: "",
          name: "Bismillah Store",
          nameUr: "بسم اللہ اسٹور",
          kind: "general",
          phone: "0300 0000000",
          city: locale === "ur" ? "کراچی" : "Karachi",
          address: null,
          taxNumber: null,
          allowNegativeStock: true,
          roundTo: 100,
          grouping: "thousand",
          receiptLanguage: locale,
          receiptSize: isShort ? "58" : "80",
          receiptNote: null,
          suspended: false,
          closedAt: null,
    isDemo: false,
        }}
      />
    </div>
  );
}

function Features() {
  const t = useTranslations("Home");
  return (
    <section id="features" className="scroll-mt-20 bg-ink text-white">
      <div className={`${wide} py-16 lg:py-24`}>
        <h2 className={heading}>{t("featuresTitle")}</h2>
        <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {(["sell", "stock", "khata", "know"] as const).map((group) => (
            <section key={group}>
              <h3 className="border-b-2 border-cream pb-2 text-xl font-semibold text-cream">{t(group)}</h3>
              <ul className="mt-1 divide-y divide-white/15">
                {([1, 2, 3, 4] as const).map((number) => (
                  <li key={number} className="py-3">
                    {t(`${group}${number}`)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}

function BothLanguages() {
  const t = useTranslations("Home");
  return (
    <section className={`${wide} grid items-center gap-x-14 gap-y-10 py-16 lg:grid-cols-[1fr_auto] lg:py-24`}>
      <div>
        <h2 className={heading}>{t("bothTitle")}</h2>
        <p className="mt-3 text-lg text-soft">{t("bothText")}</p>
      </div>
      <div className="flex flex-wrap items-start justify-center gap-6 lg:flex-nowrap">
        <SampleReceipt locale="en" />
        <SampleReceipt locale="ur" />
      </div>
    </section>
  );
}

function Questions() {
  const t = useTranslations("Home");
  return (
    <section id="questions" className="scroll-mt-20 border-t border-line bg-surface">
      <div className={`${wide} grid gap-x-14 gap-y-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-24`}>
        <h2 className={heading}>{t("questionsTitle")}</h2>
        <div className="divide-y divide-line border-y border-line">
          {questionNumbers.map((number) => (
            <details key={number} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                {t(`q${number}`)}
                <span aria-hidden className="text-2xl font-normal transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-4 text-soft">{t(`a${number}`)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
