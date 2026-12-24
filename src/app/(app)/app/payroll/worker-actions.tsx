"use client";

import { PencilSimpleIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { RecordDialog } from "@/components/ui/record-form";
import type { FieldSpec } from "@/logic/record-fields";
import type { EmployeeRow } from "@/server/services/payroll";
import { today } from "@/shared/dates";

type Method = { id: string; name: string };

function useWorkerFields(isSaved: boolean): FieldSpec[] {
  const t = useTranslations("Payroll");
  return [
    { name: "name", label: t("name"), required: true },
    { name: "job", label: t("job"), hint: t("jobHint"), required: true, half: true },
    { name: "phone", label: t("phone"), kind: "phone", half: true },
    { name: "monthlySalary", label: t("salary"), kind: "money", required: true, half: true },
    { name: "joinedOn", label: t("joinedOn"), kind: "date", required: true, half: true },
    ...(isSaved ? [{ name: "leftOn", label: t("leftOn"), kind: "date" as const, half: true }] : []),
  ];
}

export function WorkerButton() {
  const t = useTranslations("Payroll");
  return (
    <RecordDialog
      title={t("addWorker")}
      button={t("addWorker")}
      buttonProps={{ look: "main" }}
      path="/api/v1/payroll/employees"
      initial={{ joinedOn: today() }}
      toBody={(values) => ({ ...values, id: uuidv7() })}
      fields={useWorkerFields(false)}
    />
  );
}

/** What can be done for one worker: an advance, the month's slip, and their details. */
export function WorkerActions({ worker, month, methods }: { worker: EmployeeRow; month: string; methods: Method[] }) {
  const t = useTranslations("Payroll");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const fields = useWorkerFields(true);
  const methodOptions = methods.map((method) => ({ value: method.id, label: method.name }));

  return (
    <div className="flex items-center justify-end gap-2">
      <RecordDialog
        title={t("advanceTitle", { name: worker.name })}
        button={t("giveAdvance")}
        buttonProps={{ size: "small" }}
        path={`/api/v1/payroll/employees/${worker.id}/advances`}
        initial={{ direction: "out", methodId: methods[0]?.id }}
        toBody={(values) => ({ ...values, id: uuidv7() })}
        fields={[
          {
            name: "direction",
            label: t("direction"),
            kind: "select",
            required: true,
            options: [
              { value: "out", label: t("direction_out") },
              { value: "in", label: t("direction_in") },
            ],
          },
          { name: "amount", label: tCommon("amount"), kind: "money", required: true, half: true },
          { name: "methodId", label: t("paidFrom"), kind: "select", required: true, half: true, options: methodOptions },
          { name: "note", label: tCommon("note") },
        ]}
      />
      {!worker.payslip && (
        <RecordDialog
          title={t("slipTitle", { name: worker.name })}
          button={t("makeSlip")}
          buttonProps={{ size: "small", look: "dark" }}
          path={`/api/v1/payroll/employees/${worker.id}/payslips`}
          initial={{}}
          toBody={(values) => ({ ...values, month, id: uuidv7() })}
          submitLabel={t("makeSlip")}
          fields={[
            { name: "extra", label: t("extra"), kind: "money", half: true },
            { name: "otherDeduction", label: t("otherDeduction"), kind: "money", half: true },
            ...(worker.advance > 0 ? [{ name: "advanceRecovered", label: t("advanceRecovered"), kind: "money" as const }] : []),
            { name: "note", label: tCommon("note"), hint: t("slipText") },
          ]}
          onSaved={(saved: { id: string }) => router.push(`/app/payroll/${saved.id}`)}
        />
      )}
      <RecordDialog
        title={t("editWorker")}
        button={<PencilSimpleIcon size={18} aria-label={`${tCommon("edit")}: ${worker.name}`} />}
        buttonProps={{ size: "small", look: "quiet" }}
        path="/api/v1/payroll/employees"
        initial={worker}
        toBody={(values) => ({ ...values, id: worker.id })}
        fields={fields}
      />
    </div>
  );
}
