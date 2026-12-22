"use client";

import { CheckCircleIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { BotCheck } from "@/components/auth/bot-check";
import { Field, TextareaField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { callApi, useErrorText, type ApiError } from "@/lib/api";
import { whatsappLink } from "@/lib/whatsapp";
import type { PublicStore } from "@/server/services/store";
import { formatMoney } from "@/shared/money";
import { Stepper } from "./stepper";
import { useItemName, type BasketState } from "./use-basket";

const mainButton = "flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-(--shop) px-5 text-lg font-semibold text-white disabled:bg-line disabled:text-soft";

type BasketProps = { store: PublicStore; basket: BasketState; hideTitle?: boolean };

/** The basket, then the customer's details, then the order number. */
export function Basket({ store, basket, hideTitle = false }: BasketProps) {
  const t = useTranslations("Shopfront");
  const nameOf = useItemName();
  const [isCheckingOut, setCheckingOut] = useState(false);
  const [orderNumber, setOrderNumber] = useState<number | null>(null);

  if (orderNumber !== null) return <Done store={store} number={orderNumber} onBack={() => setOrderNumber(null)} />;

  if (isCheckingOut && basket.lines.length > 0) {
    return (
      <Checkout
        store={store}
        basket={basket}
        onBack={() => setCheckingOut(false)}
        onDone={(number) => {
          setOrderNumber(number);
          setCheckingOut(false);
          basket.clear();
        }}
      />
    );
  }

  return (
    <>
      {!hideTitle && <h2 className="text-lg font-semibold">{t("basket")}</h2>}
      {basket.lines.length === 0 ? (
        <p className="py-8 text-center text-soft">{t("basketEmpty")}</p>
      ) : (
        <>
          <ul className="mt-2 divide-y divide-line">
            {basket.lines.map(({ item, count }) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0">
                  <span className="block font-medium">{nameOf(item)}</span>
                  <Money paisa={item.price} className="text-sm text-soft" />
                </span>
                <Stepper item={item} name={nameOf(item)} count={count} onChange={(next) => basket.set(item.id, next)} />
              </li>
            ))}
          </ul>
          <Totals basket={basket} />
          {basket.toMinimum > 0 && <p className="mt-3 rounded-xl bg-brass-tint px-4 py-2.5">{t("minimum", { amount: formatMoney(store.minimumOrder) })}</p>}
          {basket.toMinimum === 0 && basket.toFree > 0 && <p className="mt-3 rounded-xl bg-canvas px-4 py-2.5">{t("toFree", { amount: formatMoney(basket.toFree) })}</p>}
          <button type="button" className={`mt-4 ${mainButton}`} disabled={basket.toMinimum > 0} onClick={() => setCheckingOut(true)}>
            {t("checkout")}
          </button>
        </>
      )}
    </>
  );
}

function Totals({ basket }: { basket: BasketState }) {
  const t = useTranslations("Shopfront");
  const { bill, itemsTotal, deliveryFee } = basket;
  const rows = [
    { text: t("itemsTotal"), amount: itemsTotal },
    ...(bill.tax > 0 ? [{ text: t("tax"), amount: bill.tax }] : []),
    { text: t("delivery"), amount: deliveryFee },
    ...(bill.roundOff !== 0 ? [{ text: t("rounding"), amount: bill.roundOff }] : []),
  ];
  return (
    <dl className="mt-2 border-t border-line pt-3">
      {rows.map((row) => (
        <div key={row.text} className="flex justify-between gap-4 py-0.5 text-soft">
          <dt>{row.text}</dt>
          <dd>{row.amount === 0 ? t("free") : <Money paisa={row.amount} />}</dd>
        </div>
      ))}
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <dt className="text-lg font-semibold">{t("total")}</dt>
        <dd>
          <Money paisa={bill.grandTotal} className="text-2xl font-bold" />
        </dd>
      </div>
    </dl>
  );
}

type Details = { customerName: string; phone: string; city: string; address: string; note: string; website: string };
type CheckoutProps = { store: PublicStore; basket: BasketState; onBack: () => void; onDone: (number: number) => void };

function Checkout({ store, basket, onBack, onDone }: CheckoutProps) {
  const t = useTranslations("Shopfront");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  // One ID for this order, so pressing the button twice places it once.
  const [id] = useState(() => uuidv7());
  const [details, setDetails] = useState<Details>({ customerName: "", phone: "", city: "", address: "", note: "", website: "" });
  const [botToken, setBotToken] = useState<string | null>(null);
  const [isPlacing, setPlacing] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const box = (name: keyof Details) => ({
    name,
    value: details[name],
    onChange: (event: { target: { value: string } }) => setDetails((old) => ({ ...old, [name]: event.target.value })),
    error: error?.fields?.includes(name) ? tErrors("fieldInvalid") : undefined,
  });

  async function place(event: React.FormEvent) {
    event.preventDefault();
    setPlacing(true);
    setError(null);
    const result = await callApi<{ serial: number }>("POST", `/api/public/stores/${store.slug}/orders`, {
      ...details,
      id,
      note: details.note.trim() || null,
      botToken,
      lines: basket.lines.map(({ item, quantity }) => ({ itemId: item.id, quantity })),
    });
    setPlacing(false);
    if (result.error) setError(result.error);
    else onDone(result.data.serial);
  }

  return (
    <form onSubmit={place} noValidate>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("checkout")}</h2>
        <button type="button" onClick={onBack} className="min-h-11 font-medium underline underline-offset-4">
          {tCommon("back")}
        </button>
      </div>
      <div className="mt-2 space-y-3">
        <Field label={t("name")} autoComplete="name" {...box("customerName")} />
        <Field label={t("phone")} autoComplete="tel" inputMode="tel" dir="ltr" placeholder="0300 1234567" {...box("phone")} />
        <Field label={t("city")} autoComplete="address-level2" {...box("city")} />
        <TextareaField label={t("address")} autoComplete="street-address" rows={2} {...box("address")} />
        <Field label={t("note")} optionalText={tCommon("optional")} {...box("note")} />
        {/* People never see this box. Programs fill it in, and are refused. */}
        <div aria-hidden className="hidden">
          <input tabIndex={-1} autoComplete="off" name="website" value={details.website} onChange={box("website").onChange} />
        </div>
      </div>
      <Totals basket={basket} />
      <p className="mt-3 font-medium">{t("payment")}</p>
      <BotCheck onToken={setBotToken} />
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <button type="submit" className={`mt-3 ${mainButton}`} disabled={isPlacing || !botToken}>
        {isPlacing ? t("placing") : t("place")}
      </button>
      <p className="mt-2 text-sm text-soft">{t("privacy", { shop: store.name })}</p>
    </form>
  );
}

function Done({ store, number, onBack }: { store: PublicStore; number: number; onBack: () => void }) {
  const t = useTranslations("Shopfront");
  return (
    <div className="py-4 text-center" role="status">
      <CheckCircleIcon size={56} weight="fill" className="mx-auto text-(--shop)" />
      <h2 className="mt-2 text-xl font-semibold">{t("done")}</h2>
      <p className="mt-1">{t("doneText", { number, shop: store.name })}</p>
      <a href={whatsappLink(store.whatsapp, t("messageText", { number }))} target="_blank" rel="noopener" className={`mt-5 ${mainButton}`}>
        <WhatsappLogoIcon size={22} />
        {t("messageShop")}
      </a>
      <button type="button" onClick={onBack} className="mt-3 min-h-11 font-medium underline underline-offset-4">
        {t("backToShop")}
      </button>
    </div>
  );
}
