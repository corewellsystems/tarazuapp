"use client";

import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { BalanceBeam } from "@/components/balance-beam";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, ToggleField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { type ApiError } from "@/lib/api";
import type { Method, PayChoice } from "@/logic/save-bill";
import { useErrorText } from "@/logic/use-error-text";
import { usePayment } from "@/logic/use-payment";
import { today } from "@/shared/dates";
import { formatMoney } from "@/shared/money";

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

function PayForm({ total, methods, customer, isSaving, error, onChooseCustomer, onPay }: PayDialogProps) {
  const t = useTranslations("Sale");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  const { can } = useShop();
  const payment = usePayment(total, methods, customer);
  const { cash, settled } = payment;
  const pay = (print: boolean) => onPay(payment.choice(), print);
  const problem = (method: Method) => (payment.isWrong(method) ? tErrors("amountInvalid") : undefined);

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
            value={payment.text(cash)}
            onChange={(event) => payment.set(cash, event.target.value)}
            error={problem(cash)}
            inputMode="decimal"
            dir="ltr"
            autoFocus
          />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="small" onClick={payment.setExact}>
              {t("exact")}
            </Button>
            {payment.usefulNotes.map((note) => (
              <Button key={note} size="small" onClick={() => payment.setNote(note)}>
                {formatMoney(note)}
              </Button>
            ))}
          </div>
        </>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {payment.others.map((method) => (
          <Field
            key={method.id}
            label={method.name}
            value={payment.text(method)}
            onChange={(event) => payment.set(method, event.target.value)}
            error={problem(method)}
            inputMode="decimal"
            dir="ltr"
          />
        ))}
      </div>

      <div className="mt-5 flex items-center gap-5 rounded-2xl bg-canvas p-4">
        <BalanceBeam total={total} paid={settled.paid} className="w-28 shrink-0" />
        <p aria-live="polite" className="text-lg font-semibold">
          {payment.isTooMuch ? (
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

      {payment.needsCustomer && (
        <Button className="mt-3 w-full" onClick={onChooseCustomer}>
          {t("chooseCustomer")}
        </Button>
      )}
      {settled.balance > 0 && customer && (
        <Field className="mt-3" type="date" label={t("dueOn")} min={today()} value={payment.dueOn} onChange={(event) => payment.setDueOn(event.target.value)} />
      )}
      {error?.code === "credit_limit" && can("parties.edit") && (
        <ToggleField className="mt-2" label={t("overLimit")} checked={payment.overLimit} onChange={payment.setOverLimit} />
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button disabled={isSaving || !payment.isRight} onClick={() => pay(false)}>
          {t("saveBill")}
        </Button>
        <Button type="submit" look="main" disabled={isSaving || !payment.isRight}>
          {t("saveAndPrint")}
        </Button>
      </div>
    </form>
  );
}
