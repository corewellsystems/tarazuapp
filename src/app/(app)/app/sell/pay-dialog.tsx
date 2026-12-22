"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useShop } from "@/components/app/shop";
import { BalanceBeam } from "@/components/balance-beam";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, ToggleField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { useErrorText, type ApiError } from "@/lib/api";
import { addDays, today } from "@/shared/dates";
import { amountText, formatMoney, parseMoney, settleBill } from "@/shared/money";
import type { MethodKind } from "@/shared/payments";

export type Method = { id: string; name: string; kind: MethodKind };
export type PaymentPart = { methodId: string; amount: number };
export type PayChoice = { payments: PaymentPart[]; dueOn: string | null; overLimit: boolean };

type PayDialogProps = {
  open: boolean;
  onClose: () => void;
  total: number;
  methods: Method[];
  customer: { name: string; creditDays: number | null } | null;
  isSaving: boolean;
  error: ApiError | null;
  onChooseCustomer: () => void;
  onPay: (choice: PayChoice, print: boolean) => void;
};

/** For change, cards, wallets, part payments, or several of them together. */
export function PayDialog(props: PayDialogProps) {
  const t = useTranslations("Sale");
  return (
    <Dialog open={props.open} onClose={props.onClose} title={t("payTitle")}>
      <PayForm {...props} />
    </Dialog>
  );
}

const notes = [100, 500, 1000, 5000].map((rupees) => rupees * 100);

function PayForm({ total, methods, customer, isSaving, error, onChooseCustomer, onPay }: PayDialogProps) {
  const t = useTranslations("Sale");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  const { can } = useShop();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [dueOn, setDueOn] = useState(customer?.creditDays ? addDays(today(), customer.creditDays) : "");
  const [overLimit, setOverLimit] = useState(false);

  const cash = methods.find((method) => method.kind === "cash");
  const read = (method: Method) => {
    const text = amounts[method.id]?.trim();
    return text ? parseMoney(text) : 0;
  };
  const set = (method: Method, text: string) => setAmounts((old) => ({ ...old, [method.id]: text }));

  const hasWrong = methods.some((method) => read(method) === null);
  const other = methods.filter((method) => method.kind !== "cash").reduce((sum, method) => sum + (read(method) ?? 0), 0);
  const isTooMuch = other > total;
  const settled = settleBill(total, { cash: cash ? (read(cash) ?? 0) : 0, other: Math.min(other, total) });
  const needsCustomer = settled.balance > 0 && !customer;
  /** The useful notes: the next ones at or above what is left to pay. */
  const usefulNotes = notes.filter((note) => note > total).slice(0, 3);

  function pay(print: boolean) {
    const payments = methods.flatMap((method) => {
      const amount = read(method) ?? 0;
      return amount > 0 ? [{ methodId: method.id, amount }] : [];
    });
    onPay({ payments, dueOn: settled.balance > 0 && dueOn ? dueOn : null, overLimit }, print);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        pay(true);
      }}
    >
      <div className="flex items-baseline justify-between">
        <span className="text-lg">{t("total")}</span>
        <Money paisa={total} className="text-2xl font-bold" />
      </div>

      {cash && (
        <>
          <Field
            className="mt-4"
            label={t("cashGiven")}
            value={amounts[cash.id] ?? ""}
            onChange={(event) => set(cash, event.target.value)}
            error={read(cash) === null ? tErrors("amountInvalid") : undefined}
            inputMode="decimal"
            dir="ltr"
            autoFocus
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="small" onClick={() => set(cash, amountText(Math.max(total - other, 0)))}>
              {t("exact")}
            </Button>
            {usefulNotes.map((note) => (
              <Button key={note} size="small" onClick={() => set(cash, amountText(note))}>
                {formatMoney(note)}
              </Button>
            ))}
          </div>
        </>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {methods
          .filter((method) => method.kind !== "cash")
          .map((method) => (
            <Field
              key={method.id}
              label={method.name}
              value={amounts[method.id] ?? ""}
              onChange={(event) => set(method, event.target.value)}
              error={read(method) === null ? tErrors("amountInvalid") : undefined}
              inputMode="decimal"
              dir="ltr"
            />
          ))}
      </div>

      <div className="mt-5 flex items-center gap-5 rounded-2xl bg-canvas p-4">
        <BalanceBeam total={total} paid={settled.paid} className="w-28 shrink-0" />
        <p aria-live="polite" className="text-lg font-semibold">
          {isTooMuch ? (
            <span className="text-owed">{tErrors("payment_too_much")}</span>
          ) : settled.balance > 0 ? (
            <span className="text-owed">
              {t("goesToKhata")} <Money paisa={settled.balance} className="block text-xl" />
            </span>
          ) : settled.change > 0 ? (
            <span className="text-paid">
              {t("giveBack")} <Money paisa={settled.change} className="block text-xl" />
            </span>
          ) : (
            <span className="text-paid">{t("fullyPaid")}</span>
          )}
        </p>
      </div>

      {needsCustomer && (
        <Button className="mt-3 w-full" onClick={onChooseCustomer}>
          {t("chooseCustomer")}
        </Button>
      )}
      {settled.balance > 0 && customer && (
        <Field className="mt-3" type="date" label={t("dueOn")} min={today()} value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
      )}
      {error?.code === "credit_limit" && can("parties.edit") && (
        <ToggleField className="mt-2" label={t("overLimit")} checked={overLimit} onChange={setOverLimit} />
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button disabled={isSaving || hasWrong || isTooMuch || needsCustomer} onClick={() => pay(false)}>
          {t("saveBill")}
        </Button>
        <Button type="submit" look="main" disabled={isSaving || hasWrong || isTooMuch || needsCustomer}>
          {t("saveAndPrint")}
        </Button>
      </div>
    </form>
  );
}
