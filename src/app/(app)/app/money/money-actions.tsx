"use client";

import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { useShop } from "@/components/app/shop";
import { Badge, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { RecordDialog, type FieldSpec } from "@/components/ui/record-form";
import type { MethodRow } from "@/server/services/payments";
import { startOf, today } from "@/shared/dates";
import { methodKinds } from "@/shared/payments";

type Category = { name: string; kind: "expense" | "income" };

/** The buttons for money that is not a bill: expenses, income, owner's money and moving it around. */
export function MoneyActions({ methods, categories }: { methods: MethodRow[]; categories: Category[] }) {
  const t = useTranslations("Money");
  const tCommon = useTranslations("Common");

  const methodOptions = methods.map((method) => ({ value: method.id, label: method.name }));
  const amount: FieldSpec = { name: "amount", label: tCommon("amount"), kind: "money", required: true, half: true };
  const day: FieldSpec = { name: "day", label: t("day"), kind: "date", required: true, half: true };
  const note: FieldSpec = { name: "note", label: tCommon("note") };
  const method = (label: string): FieldSpec => ({ name: "methodId", label, kind: "select", required: true, half: true, options: methodOptions });
  const initial = { methodId: methods[0]?.id, day: today() };

  /** An older day is saved at noon of that day. Today keeps the real time. */
  const entry = (kind: string | null) => (values: Record<string, unknown>) => {
    const { day: picked, ...rest } = values;
    const paidAt = picked === today() ? {} : { paidAt: new Date(startOf(String(picked)).getTime() + 12 * 60 * 60 * 1000).toISOString() };
    return { category: null, ...(kind ? { kind } : {}), ...rest, ...paidAt, id: uuidv7() };
  };
  const category = (kind: "expense" | "income"): FieldSpec => ({
    name: "category",
    label: t("forWhat"),
    hint: t("forWhatHint"),
    kind: "suggest",
    required: true,
    half: true,
    suggestions: categories.filter((one) => one.kind === kind).map((one) => one.name),
  });

  return (
    <>
      <RecordDialog
        title={t("move")}
        button={t("move")}
        path="/api/v1/payments/transfers"
        initial={{ fromMethodId: methods[0]?.id }}
        toBody={(values) => ({ ...values, id: uuidv7() })}
        fields={[
          { name: "fromMethodId", label: t("moveFrom"), kind: "select", required: true, half: true, options: methodOptions },
          { name: "toMethodId", label: t("moveTo"), kind: "select", required: true, half: true, options: methodOptions },
          { ...amount, half: false },
          note,
        ]}
      />
      <RecordDialog
        title={t("owner")}
        button={t("owner")}
        path="/api/v1/payments/entries"
        initial={{ ...initial, kind: "owner_out" }}
        toBody={entry(null)}
        fields={[
          {
            name: "kind",
            label: t("ownerText"),
            kind: "select",
            required: true,
            options: [
              { value: "owner_out", label: t("owner_out") },
              { value: "owner_in", label: t("owner_in") },
            ],
          },
          amount,
          method(t("method")),
          { ...day, half: false },
          note,
        ]}
      />
      <RecordDialog
        title={t("addIncome")}
        button={t("addIncome")}
        path="/api/v1/payments/entries"
        initial={initial}
        toBody={entry("income")}
        fields={[amount, category("income"), method(t("receivedIn")), day, note]}
      />
      <RecordDialog
        title={t("addExpense")}
        button={t("addExpense")}
        buttonProps={{ look: "main" }}
        path="/api/v1/payments/entries"
        initial={initial}
        toBody={entry("expense")}
        fields={[amount, category("expense"), method(t("paidFrom")), day, note]}
      />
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
