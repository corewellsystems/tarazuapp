"use client";

import { CopyIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { renderSVG } from "uqr";
import { Dialog } from "@/components/ui/dialog";
import { ToggleField } from "@/components/ui/field";
import { RecordForm } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { orderName } from "@/lib/plan-name";
import { formatMoney, planPrice } from "@/shared/money";
import type { PlanOrder, PlanPeriod } from "@/shared/plans";

/** Where the money goes. Set in the admin panel. */
export type Platform = {
  bankName: string;
  bankTitle: string;
  bankAccount: string;
  bankIban: string | null;
  bankQr: string | null;
  easypaisa: string | null;
  jazzcash: string | null;
};

type PayDialogProps = {
  /** What the person chose. With a plan, the mobile app can still be added or left out here. */
  chosen: PlanOrder;
  period: PlanPeriod;
  platform: Platform;
  onClose: () => void;
};

/** Shows how much to send and where, and takes the screenshot of the payment. */
export function PayDialog({ chosen, period, platform, onClose }: PayDialogProps) {
  const t = useTranslations("Settings");
  const toast = useToast();
  const [withApp, setWithApp] = useState(chosen.withApp);
  const order = { plan: chosen.plan, withApp };

  const methods = [
    { value: "bank", label: platform.bankName },
    ...(platform.easypaisa ? [{ value: "easypaisa", label: "Easypaisa" }] : []),
    ...(platform.jazzcash ? [{ value: "jazzcash", label: "JazzCash" }] : []),
  ];

  return (
    <Dialog open onClose={onClose} title={t("payTitle", { plan: orderName(t, order) })}>
      {chosen.plan && (
        <ToggleField
          className="mb-4 rounded-xl border border-line px-4 py-3!"
          label={t("appAdd", { price: formatMoney(planPrice({ plan: null, withApp: true }, period)), period: t(period === "month" ? "perMonth" : "perYear") })}
          hint={t("appAddHint")}
          checked={withApp}
          onChange={setWithApp}
        />
      )}
      <p className="font-medium">{t("payStep1", { amount: formatMoney(planPrice(order, period)) })}</p>
      <dl className="mt-3 divide-y divide-line rounded-xl border border-line">
        <PayTo name={t("bank")} value={platform.bankName} />
        <PayTo name={t("accountTitle")} value={platform.bankTitle} />
        <PayTo name={t("accountNumber")} value={platform.bankAccount} canCopy />
        {platform.bankIban && <PayTo name="IBAN" value={platform.bankIban} canCopy />}
        {platform.easypaisa && <PayTo name="Easypaisa" value={platform.easypaisa} canCopy />}
        {platform.jazzcash && <PayTo name="JazzCash" value={platform.jazzcash} canCopy />}
      </dl>
      <p className="mt-3 flex gap-2.5 rounded-xl bg-paid-tint px-4 py-2.5 text-sm text-paid">
        <ShieldCheckIcon size={20} className="mt-0.5 shrink-0" />
        {t("payOnlyHere", { name: platform.bankTitle })}
      </p>
      {platform.bankQr && (
        <figure className="mt-4 text-center">
          <div className="mx-auto w-52" dangerouslySetInnerHTML={{ __html: renderSVG(platform.bankQr, { ecc: "M" }) }} />
          <figcaption className="mt-1 text-sm text-soft">{t("scanToPay")}</figcaption>
        </figure>
      )}
      <p className="mt-5 mb-3 font-medium">{t("payStep2")}</p>
      <RecordForm
        path="/api/v1/plan/payments"
        submitLabel={t("sendPayment")}
        initial={{ method: "bank" }}
        toBody={(values) => ({ ...values, ...order, period })}
        onSaved={() => {
          onClose();
          toast(t("paymentSent"));
        }}
        fields={[
          { name: "proofKey", label: t("screenshot"), kind: "picture", required: true },
          { name: "method", label: t("paidWith"), kind: "select", required: true, half: true, options: methods },
          { name: "reference", label: t("reference"), kind: "code", half: true },
        ]}
      />
    </Dialog>
  );
}

function PayTo({ name, value, canCopy = false }: { name: string; value: string; canCopy?: boolean }) {
  const t = useTranslations("Settings");
  const toast = useToast();
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 px-4 py-1.5">
      <dt className="text-soft">{name}</dt>
      <dd className="flex items-center gap-1">
        <span dir="ltr" className="font-semibold break-all select-all">
          {value}
        </span>
        {canCopy && (
          <button
            type="button"
            aria-label={`${t("copy")}: ${name}`}
            onClick={() => navigator.clipboard.writeText(value).then(() => toast(t("copied")))}
            className="-me-2 grid h-10 w-10 shrink-0 place-items-center rounded-lg text-soft hover:bg-canvas hover:text-ink"
          >
            <CopyIcon size={18} />
          </button>
        )}
      </dd>
    </div>
  );
}
