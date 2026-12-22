"use client";

import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { RecordDialog } from "@/components/ui/record-form";
import type { Payslip } from "@/server/services/payroll";

export function SlipActions({ slip, methods }: { slip: Payslip; methods: { id: string; name: string }[] }) {
  const t = useTranslations("Payroll");
  const tCommon = useTranslations("Common");
  const left = slip.net - slip.paid;

  return (
    <>
      {slip.paid === 0 && (
        <ConfirmButton title={`${t("cancelSlip")}?`} text={t("cancelSlipText")} confirmLabel={t("cancelSlip")} path={`/api/v1/payroll/payslips/${slip.id}/cancel`} asksReason>
          {t("cancelSlip")}
        </ConfirmButton>
      )}
      {left > 0 && (
        <RecordDialog
          // A new key after each payment, so the box starts with what is left now.
          key={left}
          title={t("paySalary")}
          button={t("paySalary")}
          buttonProps={{ look: "main" }}
          path={`/api/v1/payroll/payslips/${slip.id}/payments`}
          initial={{ amount: left, methodId: methods[0]?.id }}
          toBody={(values) => ({ ...values, id: uuidv7() })}
          submitLabel={t("paySalary")}
          fields={[
            { name: "amount", label: tCommon("amount"), kind: "money", required: true, half: true },
            { name: "methodId", label: t("paidFrom"), kind: "select", required: true, half: true, options: methods.map((method) => ({ value: method.id, label: method.name })) },
          ]}
        />
      )}
    </>
  );
}
