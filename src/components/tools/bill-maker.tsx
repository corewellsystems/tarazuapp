"use client";

import { PlusIcon, PrinterIcon, TrashIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { plainShop } from "@/components/receipt/plain-shop";
import { Receipt, receiptWords } from "@/components/receipt/receipt";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { receiptMessage } from "@/components/receipt/share";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import type { Locale } from "@/i18n/locales";
import { keep, useKept } from "@/lib/kept";
import { openWhatsapp } from "@/lib/whatsapp";
import { billTotals, parseDiscount, parseMoney, parseQuantity, settleBill } from "@/shared/money";
import { units, type Unit } from "@/shared/units";
import { ToolBox, useIsRunning } from "./box";

type Line = { id: number; name: string; quantity: string; unit: Unit; price: string };
const emptyLine = (id: number): Line => ({ id, name: "", quantity: "1", unit: "piece", price: "" });

/** The bill's time is this device's time, so there is none until the page is running. */
let opened = "";
const openedAt = () => (opened ||= new Date().toISOString());

/** The shop's own details are typed once and stay on this device. */
function useShopDetail(name: string, first = "") {
  const key = `bill-maker:${name}`;
  return [useKept(key, first), (text: string) => keep(key, text)] as const;
}

/** A free bill with the real receipt of Tarazu. Nothing is sent to us and no bill is kept. */
export default function BillMaker() {
  const t = useTranslations("Tools");
  const locale = useLocale();
  const { print, area } = usePrint();
  const soldAt = useIsRunning() ? openedAt() : null;

  const [name, setName] = useShopDetail("name");
  const [phone, setPhone] = useShopDetail("phone");
  const [address, setAddress] = useShopDetail("address");
  const [number, setNumber] = useShopDetail("number", "1");
  const [size, setSize] = useShopDetail("size", "80");
  const [language, setLanguage] = useShopDetail("language", locale);

  const [customer, setCustomer] = useState("");
  const [lines, setLines] = useState<Line[]>([emptyLine(1)]);
  const [discount, setDiscount] = useState("");
  const [cash, setCash] = useState("");

  const billLocale: Locale = language === "ur" ? "ur" : "en";
  const { unit: unitName } = receiptWords(locale);
  const change = (id: number, part: Partial<Line>) => setLines((old) => old.map((line) => (line.id === id ? { ...line, ...part } : line)));

  const sold = lines.flatMap((line) => {
    const [quantity, unitPrice] = [parseQuantity(line.quantity), parseMoney(line.price)];
    return line.name.trim() && quantity && unitPrice ? [{ name: line.name.trim(), unit: line.unit, quantity, unitPrice }] : [];
  });
  const totals = billTotals({ lines: sold, discount: parseDiscount(discount) ?? undefined });
  const given = parseMoney(cash);
  const settled = settleBill(totals.grandTotal, { cash: given ?? totals.grandTotal });

  const business = plainShop({ name: name.trim() || t("yourShop"), phone, address: address.trim() || null, receiptLanguage: billLocale, receiptSize: size === "58" || size === "a4" ? size : "80" });
  const bill: ReceiptData | null = soldAt === null ? null : {
    ...totals,
    number,
    isOffline: false,
    isCancelled: false,
    soldAt,
    branch: { name: "", address: null, phone: null },
    person: null,
    customer: customer.trim() ? { name: customer.trim(), phone: null } : null,
    lines: sold.map((line, index) => ({ ...line, nameUr: null, pack: null, gross: totals.lines[index]!.gross, discount: 0 })),
    payments: given ? [{ method: receiptWords(billLocale).say("cash"), amount: given }] : [],
    change: settled.change,
    onKhata: settled.balance,
    khataBalance: null,
    dueOn: null,
    note: null,
  };

  function startNew() {
    setCustomer("");
    setLines([emptyLine(1)]);
    setDiscount("");
    setCash("");
    if (/^\d+$/.test(number)) setNumber(String(Number(number) + 1));
    opened = new Date().toISOString();
  }

  return (
    <ToolBox>
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-xl font-semibold">{t("yourDetails")}</legend>
            <Field label={t("shopName")} value={name} onChange={(event) => setName(event.target.value)} maxLength={80} />
            <Field label={t("phone")} value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" dir="ltr" maxLength={40} />
            <Field label={t("address")} value={address} onChange={(event) => setAddress(event.target.value)} maxLength={120} />
            <Field label={t("billNumber")} value={number} onChange={(event) => setNumber(event.target.value)} dir="ltr" maxLength={20} />
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-xl font-semibold">{t("whatSold")}</legend>
            <ul className="space-y-4">
              {lines.map((line) => (
                <li key={line.id} className="grid grid-cols-3 gap-2.5 border-b border-line pb-4">
                  <div className="col-span-full flex items-end gap-2.5">
                    <Field label={t("itemName")} value={line.name} onChange={(event) => change(line.id, { name: event.target.value })} maxLength={80} className="flex-1" />
                    <Button look="quiet" aria-label={t("removeLine")} disabled={lines.length === 1} onClick={() => setLines(lines.filter(({ id }) => id !== line.id))} className="px-3">
                      <TrashIcon size={20} />
                    </Button>
                  </div>
                  <Field label={t("quantity")} value={line.quantity} onChange={(event) => change(line.id, { quantity: event.target.value })} inputMode="decimal" dir="ltr" />
                  <SelectField label={t("unit")} value={line.unit} onChange={(event) => change(line.id, { unit: event.target.value as Unit })} options={units.map((unit) => ({ value: unit, label: unitName(unit) }))} />
                  <Field label={t("price")} value={line.price} onChange={(event) => change(line.id, { price: event.target.value })} inputMode="decimal" dir="ltr" />
                </li>
              ))}
            </ul>
            <Button className="mt-4" onClick={() => setLines([...lines, emptyLine(Math.max(...lines.map(({ id }) => id)) + 1)])}>
              <PlusIcon size={18} weight="bold" />
              {t("addLine")}
            </Button>
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-3">
            <legend className="mb-3 text-xl font-semibold">{t("payment")}</legend>
            <Field label={t("customer")} value={customer} onChange={(event) => setCustomer(event.target.value)} maxLength={80} />
            <Field label={t("discount")} hint={t("discountHint")} value={discount} onChange={(event) => setDiscount(event.target.value)} dir="ltr" />
            <Field label={t("cashGiven")} hint={t("cashGivenHint")} value={cash} onChange={(event) => setCash(event.target.value)} inputMode="decimal" dir="ltr" />
          </fieldset>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label={t("billLanguage")}
              value={billLocale}
              onChange={(event) => setLanguage(event.target.value)}
              options={[
                { value: "ur", label: "اردو" },
                { value: "en", label: "English" },
              ]}
            />
            <SelectField
              label={t("paper")}
              value={business.receiptSize}
              onChange={(event) => setSize(event.target.value)}
              options={[
                { value: "80", label: "80 mm" },
                { value: "58", label: "58 mm" },
                { value: "a4", label: "A4" },
              ]}
            />
          </div>
          <div className="flex min-h-96 justify-center overflow-x-auto rounded-2xl bg-canvas p-5">
            {bill && (
              <div className="h-fit bg-white p-3 shadow-card">
                <Receipt data={bill} business={business} />
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button look="main" disabled={!sold.length} onClick={() => print(<Receipt data={bill!} business={business} />)}>
              <PrinterIcon size={20} />
              {t("printPdf")}
            </Button>
            <Button disabled={!sold.length} onClick={() => openWhatsapp(null, `${receiptMessage(bill!, business)}\n\ntarazuapp.com`)}>
              <WhatsappLogoIcon size={20} />
              {t("sendWhatsapp")}
            </Button>
            <Button look="quiet" onClick={startNew}>
              {t("newBill")}
            </Button>
          </div>
          <p className="text-sm text-soft">{t("staysHere")}</p>
        </div>
      </div>
      {area}
    </ToolBox>
  );
}
