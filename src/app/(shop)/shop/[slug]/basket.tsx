"use client";

import { CheckCircleIcon, LockKeyIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { BotCheck } from "@/components/auth/bot-check";
import { Field, TextareaField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { callApi, type ApiError } from "@/lib/api";
import { whatsappLink } from "@/lib/whatsapp";
import { useErrorText } from "@/logic/use-error-text";
import type { PublicStore } from "@/server/services/store";
import { formatMoney } from "@/shared/money";
import type { StoreCustomer } from "@/server/services/store-customers";
import { CustomerLogin } from "./customer-login";
import { Stepper } from "./stepper";
import { Totals } from "./totals";
import { useItemName, type BasketState } from "./use-basket";

const mainButton = "flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-(--shop) px-5 text-lg font-semibold text-white disabled:bg-line disabled:text-soft";

type BasketProps = { store: PublicStore; basket: BasketState; customer: StoreCustomer | null; hideTitle?: boolean };
type Placed = { id: string; number: number; name: string; phone: string };

/** The basket, then the customer's details, then the order number. */
export function Basket({ store, basket, customer, hideTitle = false }: BasketProps) {
  const t = useTranslations("Shopfront");
  const nameOf = useItemName();
  const [isCheckingOut, setCheckingOut] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);

  if (placed) return <Done store={store} placed={placed} customer={customer} onBack={() => setPlaced(null)} />;

  if (isCheckingOut && basket.lines.length > 0) {
    return (
      <Checkout
        store={store}
        basket={basket}
        customer={customer}
        onBack={() => setCheckingOut(false)}
        onDone={(order) => {
          setPlaced(order);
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
          <Totals {...basket} />
          {basket.toMinimum === 0 && basket.isFree && <p className="mt-3 rounded-xl bg-paid-tint px-4 py-2.5 font-medium text-paid">{t("freeNow")}</p>}
          {basket.toMinimum > 0 && <p className="mt-3 rounded-xl cream-box px-4 py-2.5">{t("minimum", { amount: formatMoney(store.minimumOrder) })}</p>}
          {basket.toMinimum === 0 && basket.toFree > 0 && <p className="mt-3 rounded-xl bg-canvas px-4 py-2.5">{t("toFree", { amount: formatMoney(basket.toFree) })}</p>}
          <button type="button" className={`mt-4 ${mainButton}`} disabled={basket.toMinimum > 0} onClick={() => setCheckingOut(true)}>
            {t("checkout")}
          </button>
        </>
      )}
    </>
  );
}

type Details = { customerName: string; phone: string; city: string; address: string; note: string; website: string };
type CheckoutProps = { store: PublicStore; basket: BasketState; customer: StoreCustomer | null; onBack: () => void; onDone: (placed: Placed) => void };

function Checkout({ store, basket, customer, onBack, onDone }: CheckoutProps) {
  const t = useTranslations("Shopfront");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  // One ID for this order, so pressing the button twice places it once.
  const [id] = useState(() => uuidv7());
  const [details, setDetails] = useState<Details>({
    customerName: customer?.name ?? "",
    phone: customer?.phone ?? "",
    city: customer?.city ?? "",
    address: customer?.address ?? "",
    note: "",
    website: "",
  });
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
    else onDone({ id, number: result.data.serial, name: details.customerName, phone: details.phone });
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
      <Totals {...basket} />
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
      <p className="mt-2 flex gap-2 text-sm text-soft">
        <LockKeyIcon size={18} className="mt-0.5 shrink-0 text-paid" />
        {t("privacy", { shop: store.name })}
      </p>
    </form>
  );
}

type DoneProps = { store: PublicStore; placed: Placed; customer: StoreCustomer | null; onBack: () => void };

function Done({ store, placed, customer, onBack }: DoneProps) {
  const t = useTranslations("Shopfront");
  const { number } = placed;
  return (
    <div className="py-4">
      <div className="text-center" role="status">
        <CheckCircleIcon size={56} weight="fill" className="mx-auto text-(--shop)" />
        <h2 className="mt-2 text-xl font-semibold">{t("done")}</h2>
        <p className="mt-1">{t("doneText", { number, shop: store.name })}</p>
      </div>
      <Link href={`/shop/${store.slug}/orders/${placed.id}`} className={`mt-5 ${mainButton}`}>
        {t("seeStatus")}
      </Link>
      <a
        href={whatsappLink(store.whatsapp, t("messageText", { number }))}
        target="_blank"
        rel="noopener"
        className="mt-2.5 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong px-4 font-semibold hover:border-ink"
      >
        <WhatsappLogoIcon size={22} />
        {t("messageShop")}
      </a>
      <button type="button" onClick={onBack} className="mx-auto mt-2 block min-h-11 font-medium underline underline-offset-4">
        {t("backToShop")}
      </button>
      {!customer && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-3 font-medium">{t("loginAfter")}</p>
          <CustomerLogin slug={store.slug} whatsapp={store.whatsapp} order={placed} />
        </div>
      )}
    </div>
  );
}
