import { getTranslations } from "next-intl/server";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Badge, Empty, PageHeader, Panel } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import { adminPage } from "@/server/platform/context";
import { listPayments } from "@/server/platform/services";
import { formatMoney } from "@/shared/money";

const planNames = { basic: "planBasic", mid: "planMid", pro: "planPro" } as const;
const methodNames: Record<string, string> = { bank: "Bank", easypaisa: "Easypaisa", jazzcash: "JazzCash" };

export default async function PaymentsPage() {
  await adminPage();
  const payments = await listPayments();
  const t = await getTranslations("Platform");
  const tSettings = await getTranslations("Settings");

  return (
    <>
      <PageHeader title={t("payments")} />
      <Panel>
        {payments.length === 0 ? (
          <Empty text={t("noPayments")} />
        ) : (
          <ul className="divide-y divide-line">
            {payments.map((payment) => {
              const plan = tSettings(planNames[payment.plan]);
              const amount = formatMoney(payment.amount);
              return (
                <li key={payment.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                  <div className="min-w-52 flex-1">
                    <p className="font-semibold">{payment.business}</p>
                    <p className="text-sm text-soft">
                      {plan}, {t("months", { count: payment.months })} · <When at={payment.sentAt} time />
                    </p>
                    <p className="text-sm text-soft">
                      {methodNames[payment.method]} {payment.reference && <bdi dir="ltr">{payment.reference}</bdi>}
                    </p>
                  </div>
                  <p className="text-lg font-semibold tabular-nums">{amount}</p>
                  <a href={`/api/platform/files/${payment.proofKey}`} target="_blank" className="font-medium underline underline-offset-4">
                    {t("seeProof")}
                  </a>
                  {payment.accepted === null ? (
                    <div className="flex gap-2">
                      <ConfirmButton size="small" title={t("refuseTitle")} text={t("refuseText")} confirmLabel={t("refuse")} path={`/api/platform/payments/${payment.id}`} body={{ accepted: false }} asksReason>
                        {t("refuse")}
                      </ConfirmButton>
                      <ConfirmButton
                        size="small"
                        look="main"
                        title={t("acceptTitle")}
                        text={t("acceptText", { plan, shop: payment.business, amount })}
                        confirmLabel={t("accept")}
                        path={`/api/platform/payments/${payment.id}`}
                        body={{ accepted: true }}
                      >
                        {t("accept")}
                      </ConfirmButton>
                    </div>
                  ) : (
                    <Badge tone={payment.accepted ? "good" : "bad"}>{tSettings(payment.accepted ? "accepted" : "rejected")}</Badge>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}
