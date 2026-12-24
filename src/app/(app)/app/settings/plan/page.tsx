import { ShieldCheckIcon } from "@phosphor-icons/react/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { HelpLink } from "@/components/help-link";
import { Badge, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { orderName, planNames } from "@/lib/plan-name";
import { whatsappLink } from "@/lib/whatsapp";
import { helpWhatsapp } from "@/server/help";
import { isInApp } from "@/server/in-app";
import { pageContext } from "@/server/page";
import { getPlatformSettings, listPlanPayments } from "@/server/services/plan";
import { daysUntil, writeDate } from "@/shared/dates";
import { formatMoney } from "@/shared/money";
import { PlanPicker } from "./plan-picker";


export default async function PlanPage() {
  const context = await pageContext("billing.manage");
  const t = await getTranslations("Settings");
  const inApp = await isInApp();
  const [platform, payments, whatsapp, locale] = await Promise.all([getPlatformSettings(), listPlanPayments(context), helpWhatsapp(), getLocale()]);
  const waiting = payments.find((payment) => payment.accepted === null);
  const end = <When at={context.planEndsAt} />;

  const isTrial = context.planKind === "trial";
  const isAppInTrial = isTrial && context.appEndsAt === context.planEndsAt;
  const appUntil = context.appEndsAt && writeDate(new Date(context.appEndsAt), locale);
  const app = {
    isOn: context.hasApp,
    isPaid: context.hasApp && !isAppInTrial,
    status: !context.hasApp ? t("appOff") : appUntil && t(isAppInTrial ? "appInTrial" : "appOn", { date: appUntil }),
    // Someone on trial pays for a plan first, or the app would open an empty shop.
    canPayAlone: !context.isReadOnly && (!isTrial || payments.some((payment) => payment.accepted && payment.plan)),
    askLink: whatsapp && whatsappLink(whatsapp, t("appAsk", { shop: context.business.name })),
  };

  return (
    <>
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-soft">{t("yourPlan")}</p>
          <p className="text-xl font-semibold">{t(planNames[context.plan])}</p>
          {isTrial && <p>{t("onTrial")}</p>}
        </div>
        <div className="text-end">
          <p className="text-lg font-semibold">{context.isReadOnly ? t("planEnded") : t("daysLeft", { days: daysUntil(context.planEndsAt) })}</p>
          <p className="text-soft">{end}</p>
        </div>
      </Panel>

      {waiting && (
        <Panel className="flex gap-4 p-5">
          <ShieldCheckIcon size={30} className="shrink-0 text-paid" />
          <div>
            <h2 className="text-lg font-semibold">{t("checkingTitle")}</h2>
            <p className="text-soft">{t("checkingText", { amount: formatMoney(waiting.amount) })}</p>
            <HelpLink className="mt-1 font-semibold text-ink!" />
          </div>
        </Panel>
      )}

      {!inApp && <PlanPicker current={isTrial ? null : context.plan} platform={platform} app={app} />}

      {payments.length > 0 && (
        <Panel title={t("pastPayments")}>
          <ul className="divide-y divide-line">
            {payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <span>
                  <span className="font-semibold">{orderName(t, payment)}</span>, {payment.months === 12 ? t("yearly") : t("monthly")}
                  <span className="block text-sm text-soft">
                    <When at={payment.createdAt} />
                    {payment.reason && `: ${payment.reason}`}
                  </span>
                </span>
                <Money paisa={payment.amount} className="ms-auto font-semibold" />
                <Badge tone={payment.accepted === null ? "warn" : payment.accepted ? "good" : "bad"}>
                  {t(payment.accepted === null ? "waiting" : payment.accepted ? "accepted" : "rejected")}
                </Badge>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
