import { ShieldCheckIcon } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { HelpLink } from "@/components/help-link";
import { Badge, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { isInApp } from "@/server/in-app";
import { pageContext } from "@/server/page";
import { getPlatformSettings, listPlanPayments } from "@/server/services/plan";
import { daysUntil } from "@/shared/dates";
import { formatMoney } from "@/shared/money";
import { PlanPicker } from "./plan-picker";

const planNames = { basic: "planBasic", mid: "planMid", pro: "planPro" } as const;

export default async function PlanPage() {
  const context = await pageContext("billing.manage");
  const t = await getTranslations("Settings");
  const inApp = await isInApp();
  const [platform, payments] = await Promise.all([getPlatformSettings(), listPlanPayments(context)]);
  const waiting = payments.find((payment) => payment.accepted === null);
  const end = <When at={context.planEndsAt} />;

  return (
    <>
      <Panel className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-soft">{t("yourPlan")}</p>
          <p className="text-xl font-semibold">{t(planNames[context.plan])}</p>
          {context.planKind === "trial" && <p>{t("onTrial")}</p>}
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

      {!inApp && <PlanPicker current={context.planKind === "trial" ? null : context.plan} platform={platform} />}

      {payments.length > 0 && (
        <Panel title={t("pastPayments")}>
          <ul className="divide-y divide-line">
            {payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <span>
                  <span className="font-semibold">{t(planNames[payment.plan])}</span>, {payment.months === 12 ? t("yearly") : t("monthly")}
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
