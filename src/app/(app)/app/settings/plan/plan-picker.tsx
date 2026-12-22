"use client";

import { CheckIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { RecordForm } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { formatMoney } from "@/shared/money";
import { planDetails, plans, type Feature, type Plan } from "@/shared/plans";

const planNames = { basic: "planBasic", mid: "planMid", pro: "planPro" } as const;
type Period = "month" | "year";

type Platform = { bankName: string; bankTitle: string; bankAccount: string; easypaisa: string; jazzcash: string };

export function PlanPicker({ current, platform }: { current: Plan | null; platform: Platform }) {
  const t = useTranslations("Settings");
  const tNav = useTranslations("Nav");
  const toast = useToast();
  const [period, setPeriod] = useState<Period>("month");
  const [paying, setPaying] = useState<Plan | null>(null);

  const priceOf = (plan: Plan) => planDetails[plan][period === "month" ? "monthlyPrice" : "yearlyPrice"];
  /** Only what a plan adds on top of the one before it. */
  const extras = (plan: Plan): Feature[] => {
    const before = plans[plans.indexOf(plan) - 1];
    return planDetails[plan].features.filter((feature) => !before || !planDetails[before].features.includes(feature));
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("choosePlan")}</h2>
        <div role="group" aria-label={t("choosePlan")} className="inline-flex rounded-xl border border-line bg-surface p-1">
          {(["month", "year"] as const).map((one) => (
            <button
              key={one}
              type="button"
              aria-pressed={period === one}
              onClick={() => setPeriod(one)}
              className={`min-h-10 rounded-lg px-3.5 text-sm font-medium ${period === one ? "bg-ink text-white" : "text-soft hover:text-ink"}`}
            >
              {t(one === "month" ? "monthly" : "yearly")}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Panel key={plan} className={`flex flex-col p-5 ${plan === current ? "ring-2 ring-ink" : ""}`}>
            <h3 className="text-lg font-semibold">{t(planNames[plan])}</h3>
            <p className="mt-1">
              <Money paisa={priceOf(plan)} className="text-xl font-semibold" />{" "}
              <span className="text-sm text-soft">{t(period === "month" ? "perMonth" : "perYear")}</span>
            </p>
            <ul className="mt-4 mb-5 flex-1 space-y-1.5">
              <PlanPoint>{t("usersCount", { count: planDetails[plan].users })}</PlanPoint>
              <PlanPoint>{t("branchesCount", { count: planDetails[plan].branches })}</PlanPoint>
              {extras(plan).map((feature) => (
                <PlanPoint key={feature}>{tNav(`feature_${feature}`)}</PlanPoint>
              ))}
            </ul>
            <Button look={plan === "pro" ? "main" : "second"} onClick={() => setPaying(plan)}>
              {t("payTitle", { plan: t(planNames[plan]) })}
            </Button>
          </Panel>
        ))}
      </div>

      <Dialog open={paying !== null} onClose={() => setPaying(null)} title={paying ? t("payTitle", { plan: t(planNames[paying]) }) : ""}>
        {paying && (
          <>
            <p className="font-medium">{t("payStep1", { amount: formatMoney(priceOf(paying)) })}</p>
            <dl className="mt-3 divide-y divide-line rounded-xl border border-line">
              <PayTo name={platform.bankName} value={platform.bankAccount} note={platform.bankTitle} />
              <PayTo name="Easypaisa" value={platform.easypaisa} />
              <PayTo name="JazzCash" value={platform.jazzcash} />
            </dl>
            <p className="mt-5 mb-3 font-medium">{t("payStep2")}</p>
            <RecordForm
              path="/api/v1/plan/payments"
              submitLabel={t("sendPayment")}
              initial={{ method: "easypaisa" }}
              toBody={(values) => ({ ...values, plan: paying, period })}
              onSaved={() => {
                setPaying(null);
                toast(t("paymentSent"));
              }}
              fields={[
                { name: "proofKey", label: t("screenshot"), kind: "picture", required: true },
                {
                  name: "method",
                  label: t("paidWith"),
                  kind: "select",
                  required: true,
                  half: true,
                  options: [
                    { value: "easypaisa", label: "Easypaisa" },
                    { value: "jazzcash", label: "JazzCash" },
                    { value: "bank", label: t("bank") },
                  ],
                },
                { name: "reference", label: t("reference"), kind: "code", half: true },
              ]}
            />
          </>
        )}
      </Dialog>
    </section>
  );
}

function PlanPoint({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <CheckIcon size={18} weight="bold" className="mt-1 shrink-0 text-paid" />
      {children}
    </li>
  );
}

function PayTo({ name, value, note }: { name: string; value: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-2.5">
      <dt>{name}</dt>
      <dd dir="ltr" className="font-semibold select-all">
        {value}
        {note && <span className="block text-end text-sm font-normal text-soft">{note}</span>}
      </dd>
    </div>
  );
}
