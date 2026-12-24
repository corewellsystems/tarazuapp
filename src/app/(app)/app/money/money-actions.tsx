"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { Badge, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { RecordDialog } from "@/components/ui/record-form";
import { moneyForms } from "@/logic/money-forms";
import type { FieldSpec } from "@/logic/record-fields";
import type { MethodRow } from "@/server/services/payments";
import { methodKinds } from "@/shared/payments";

type Category = { name: string; kind: "expense" | "income" };

/** The buttons for money that is not a bill: expenses, income, owner's money and moving it around. */
export function MoneyActions({ methods, categories }: { methods: MethodRow[]; categories: Category[] }) {
  const t = useTranslations("Money");
  const tCommon = useTranslations("Common");

  const forms = moneyForms({ say: t, common: tCommon, methods, categories });

  return (
    <>
      <RecordDialog title={t("move")} button={t("move")} {...forms.move} />
      <RecordDialog title={t("owner")} button={t("owner")} {...forms.owner} />
      <RecordDialog title={t("addIncome")} button={t("addIncome")} {...forms.income} />
      <RecordDialog title={t("addExpense")} button={t("addExpense")} buttonProps={{ look: "main" }} {...forms.expense} />
    </>
  );
}

export function MethodList({ methods }: { methods: MethodRow[] }) {
  const t = useTranslations("Money");
  const tCommon = useTranslations("Common");
  const { isReadOnly } = useShop();
  const fields: FieldSpec[] = [
    { name: "name", label: t("methodName"), required: true },
    { name: "kind", label: t("methodKind"), kind: "select", required: true, half: true, options: methodKinds.map((kind) => ({ value: kind, label: t(`kindOf_${kind}`) })) },
  ];

  return (
    <Panel
      title={t("methods")}
      className="mt-6 max-w-2xl"
      action={
        !isReadOnly && (
          <RecordDialog
            title={t("addMethod")}
            button={t("addMethod")}
            buttonProps={{ size: "small" }}
            path="/api/v1/methods"
            initial={{ kind: "bank" }}
            fields={[...fields, { name: "openingBalance", label: t("openingBalance"), kind: "money", half: true }]}
          />
        )
      }
    >
      <ul className="divide-y divide-line">
        {methods.map((method) => (
          <li key={method.id} className="flex items-center gap-3 px-5 py-3">
            <span className="flex-1 font-medium">
              {method.name} <Badge>{t(`kindOf_${method.kind}`)}</Badge> {!method.active && <Badge tone="bad">{tCommon("inactive")}</Badge>}
            </span>
            <Money paisa={method.balance} />
            {!isReadOnly && (
              <RecordDialog
                title={method.name}
                button={tCommon("edit")}
                buttonProps={{ size: "small" }}
                method="PATCH"
                path={`/api/v1/methods/${method.id}`}
                initial={method}
                fields={[...fields, { name: "openingBalance", label: t("openingBalance"), kind: "money", half: true }, { name: "active", label: t("isActive"), kind: "toggle" }]}
              />
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
