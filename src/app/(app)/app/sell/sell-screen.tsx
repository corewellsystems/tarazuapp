"use client";

import { CaretDownIcon, PauseIcon, StackIcon, UserIcon, XIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useState } from "react";
import { uuidv7 } from "uuidv7";
import { PartyPicker } from "@/components/app/party-picker";
import { useShop } from "@/components/app/shop";
import { Receipt } from "@/components/receipt/receipt";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { callApi } from "@/lib/api";
import { keepSalePage } from "@/lib/offline";
import { sendBill } from "@/lib/outbox";
import type { Correcting } from "@/logic/save-bill";
import { useErrorText } from "@/logic/use-error-text";
import { useSelling, type SellData } from "@/logic/use-selling";
import { formatMoney } from "@/shared/money";
import { BillLines } from "./bill-lines";
import { HeldDialog } from "./held-dialog";
import { ItemPicker } from "./item-picker";
import { PayDialog } from "./pay-dialog";
import { SavedDialog } from "./saved-dialog";
import { ShortStockDialog } from "./short-stock";

type SellScreenProps = { data: SellData; correcting?: Correcting };

/** Scan, then one button. Everything else is there, but out of the way. */
export function SellScreen({ data, correcting }: SellScreenProps) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const format = useFormatter();
  const router = useRouter();
  const toast = useToast();
  const shop = useShop();
  const { print, area } = usePrint();

  const [open, setOpen] = useState<"none" | "pay" | "held" | "customer" | "udhaar">("none");
  const [isBillShown, setBillShown] = useState(false);
  const [saved, setSaved] = useState<ReceiptData | null>(null);

  const selling = useSelling({
    data,
    shop,
    correcting,
    send: sendBill,
    onSaved(receipt, shouldPrint) {
      setOpen("none");
      setSaved(receipt);
      if (shouldPrint) print(<Receipt data={receipt} business={shop.business} />);
    },
  });
  const { bill, items, cash, canSave, isSaving, error, unsure, replaces } = selling;
  const { totals, party, lines } = bill;

  useEffect(() => {
    void keepSalePage();
  }, []);

  function startNext() {
    setSaved(null);
    setBillShown(false);
    if (replaces) {
      selling.stopCorrecting();
      router.replace("/app/sell");
    }
  }

  const payLater = (customer = party) => {
    if (!customer) return setOpen("udhaar");
    void selling.payLater(customer);
  };

  async function hold() {
    if (lines.length === 0) return;
    const result = await callApi("POST", "/api/v1/sales/held", { id: uuidv7(), label: selling.label(), content: bill.content() });
    if (result.error) return selling.setError(result.error);
    bill.clear();
    toast(t("heldSaved"));
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const actions: Record<string, () => void> = { F8: () => void selling.payCash(false), F9: () => void selling.payCash(true), F4: () => void hold() };
    const action = actions[event.key];
    if (!action || open !== "none" || saved || unsure) return;
    event.preventDefault();
    action();
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, []);

  return (
    <div data-full-width className="-mx-4 -mt-6 -mb-28 flex h-[calc(100dvh-var(--top)-var(--notice,0px))] max-md:h-[calc(100dvh-4rem-var(--top)-var(--notice,0px))] md:-mx-8 md:-mb-10 lg:grid lg:grid-cols-[1fr_25rem] lg:grid-rows-1">
      <section className="flex min-w-0 flex-1 flex-col p-4 max-lg:pb-24 lg:p-5">
        <h1 className="sr-only">{t("title")}</h1>
        {replaces && <p className="mb-3 rounded-xl cream-box px-4 py-2.5">{t("correcting", { number: replaces.number })}</p>}
        <ItemPicker items={items} onPick={bill.add} />
      </section>

      <section
        aria-label={t("bill")}
        className={`flex flex-col border-line bg-surface lg:border-s ${isBillShown ? "fixed inset-0 z-40" : "max-lg:hidden"} lg:static lg:z-auto`}
      >
        <div className="flex items-center gap-2 border-b border-line p-3">
          <button type="button" onClick={() => setOpen("customer")} className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 text-start hover:bg-canvas">
            <UserIcon size={22} className="shrink-0" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{party?.name ?? t("walkIn")}</span>
              {party && party.balance !== 0 && (
                <span className={`block text-sm ${party.balance > 0 ? "text-owed" : "text-paid"}`}>
                  {t(party.balance > 0 ? "owes" : "hasAdvance", { amount: formatMoney(Math.abs(party.balance)) })}
                </span>
              )}
            </span>
          </button>
          {party && (
            <IconButton label={t("walkIn")} onClick={() => bill.setParty(null)}>
              <XIcon size={18} weight="bold" />
            </IconButton>
          )}
          <IconButton label={t("held")} onClick={() => setOpen("held")}>
            <StackIcon size={22} />
          </IconButton>
          <span className="lg:hidden">
            <IconButton label={t("title")} onClick={() => setBillShown(false)}>
              <CaretDownIcon size={22} weight="bold" />
            </IconButton>
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <BillLines bill={bill} />
          {lines.length > 0 && (
            <details className="border-t border-line px-4 py-2">
              <summary className="min-h-11 cursor-pointer py-2.5 font-medium">{t("extras")}</summary>
              <div className="grid grid-cols-2 gap-3 pb-3">
                <Field
                  label={t("discount")}
                  hint={t("discountHint")}
                  value={bill.extras.discount}
                  disabled={!shop.can("sales.discount")}
                  error={bill.wrongDiscount ? errorText({ code: "amountInvalid" }) : undefined}
                  onChange={(event) => bill.setExtras({ discount: event.target.value })}
                  inputMode="decimal"
                  dir="ltr"
                />
                <Field
                  label={t("charges")}
                  value={bill.extras.charges}
                  error={bill.wrongCharges ? errorText({ code: "amountInvalid" }) : undefined}
                  onChange={(event) => bill.setExtras({ charges: event.target.value })}
                  inputMode="decimal"
                  dir="ltr"
                />
                <Field className="col-span-2" label={tCommon("note")} value={bill.extras.note} maxLength={200} onChange={(event) => bill.setExtras({ note: event.target.value })} />
              </div>
            </details>
          )}
        </div>

        <div className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <dl className="text-sm text-soft">
            {totals.discount > 0 && <TotalRow name={t("discount")} paisa={-totals.discount} />}
            {totals.tax > 0 && <TotalRow name={t("tax")} paisa={totals.tax} />}
            {totals.charges > 0 && <TotalRow name={t("charges")} paisa={totals.charges} />}
            {totals.roundOff !== 0 && <TotalRow name={t("roundOff")} paisa={totals.roundOff} />}
          </dl>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-semibold">{t("total")}</span>
            <Money paisa={totals.grandTotal} className="text-2xl font-bold" />
          </div>
          {error && open === "none" && (
            <p role="alert" className="mt-2 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
              {errorText(error)}
            </p>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Button look="main" className="col-span-2 min-h-15 text-xl" disabled={!canSave || !cash} onClick={() => selling.payCash(true)}>
              {t("cash")} {lines.length > 0 && <Money paisa={totals.grandTotal} />}
            </Button>
            <Button disabled={!canSave} onClick={() => payLater()}>
              {t("udhaar")}
            </Button>
            <Button disabled={!canSave} onClick={() => setOpen("pay")}>
              {t("otherWays")}
            </Button>
          </div>
          <div className="mt-2 flex justify-between">
            <Button look="quiet" size="small" disabled={lines.length === 0} className="disabled:bg-transparent" onClick={hold}>
              <PauseIcon size={18} />
              {t("hold")}
            </Button>
            <Button look="quiet" size="small" disabled={lines.length === 0} className="disabled:bg-transparent" onClick={bill.clear}>
              {t("clear")}
            </Button>
          </div>
          <p className="hidden text-center text-xs text-soft xl:block">{t("keys")}</p>
        </div>
      </section>

      {!isBillShown && lines.length > 0 && (
        <button
          type="button"
          onClick={() => setBillShown(true)}
          className="fixed inset-x-3 bottom-19 z-30 flex min-h-14 items-center justify-between rounded-2xl bg-ink px-5 font-semibold text-white shadow-raised lg:hidden md:bottom-4 md:start-67"
        >
          <span>
            {t("viewBill")} ({format.number(lines.length)})
          </span>
          <Money paisa={totals.grandTotal} className="text-lg" />
        </button>
      )}

      <PartyPicker
        open={open === "customer" || open === "udhaar"}
        onClose={() => setOpen((now) => (now === "pay" ? now : "none"))}
        title={t("chooseCustomer")}
        parties={data.customers}
        onPick={(picked) => {
          bill.setParty(picked);
          if (open === "udhaar") payLater(picked);
        }}
      />
      <PayDialog
        key={party?.id ?? "walk-in"}
        open={open === "pay"}
        onClose={() => setOpen("none")}
        total={totals.grandTotal}
        methods={data.methods}
        customer={party}
        isSaving={isSaving}
        error={error}
        onChooseCustomer={() => setOpen("customer")}
        onPay={selling.save}
      />
      <ShortStockDialog open={unsure !== null} shortages={bill.shortages} isSaving={isSaving} onBack={selling.forgetUnsure} onSell={() => unsure?.sell()} />
      <HeldDialog open={open === "held"} onClose={() => setOpen("none")} onOpen={(content) => bill.open(content, items)} />
      <SavedDialog receipt={saved} onPrint={(receipt) => print(<Receipt data={receipt} business={shop.business} />)} onNext={startNext} />
      {area}
    </div>
  );
}

function TotalRow({ name, paisa }: { name: string; paisa: number }) {
  return (
    <div className="flex justify-between">
      <dt>{name}</dt>
      <dd>
        <Money paisa={paisa} />
      </dd>
    </div>
  );
}

function IconButton({ label, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return <button type="button" aria-label={label} title={label} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl hover:bg-canvas" {...props} />;
}
