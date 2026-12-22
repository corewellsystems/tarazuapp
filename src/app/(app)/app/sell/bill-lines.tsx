"use client";

import { CaretDownIcon, MinusIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useShop } from "@/components/app/shop";
import { Field, SelectField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { amountText, formatQuantity, lineTotal, parseDiscount, parseMoney, parseQuantity, type Discount } from "@/shared/money";
import { sellsInParts } from "@/shared/units";
import type { Bill, BillLine } from "./use-bill";

export function BillLines({ bill }: { bill: Bill }) {
  const t = useTranslations("Sale");
  if (bill.lines.length === 0) return <p className="px-5 py-10 text-center text-soft">{t("empty")}</p>;
  return (
    <ul className="divide-y divide-line">
      {bill.lines.map((line) => (
        <Line key={line.key} line={line} bill={bill} />
      ))}
    </ul>
  );
}

function Line({ line, bill }: { line: BillLine; bill: Bill }) {
  const t = useTranslations("Sale");
  const tItems = useTranslations("Items");
  const tErrors = useTranslations("Errors");
  const locale = useLocale();
  const { can } = useShop();
  const [isOpen, setOpen] = useState(false);

  const { item } = line;
  const name = locale === "ur" ? (item.nameUr ?? item.name) : item.name;
  const pack = item.packs.find((one) => one.id === line.packId);
  const isShort = bill.shortages.some((one) => one.item.id === item.id);
  const hasParts = !pack && sellsInParts(item.unit);
  const unit = pack?.name ?? tItems(`short_${item.unit}`);
  const total = lineTotal({ unitPrice: line.unitPrice, quantity: line.quantity, discount: line.discount ?? undefined });

  function step(by: number) {
    const next = line.quantity + by;
    if (next <= 0) bill.remove(line.key);
    else bill.change(line.key, { quantity: next });
  }

  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={() => setOpen(!isOpen)} aria-expanded={isOpen} className="min-w-0 flex-1 rounded-lg text-start">
          <span className="font-medium">{name}</span>
          <span className="flex items-center gap-1 text-sm text-soft">
            <Money paisa={line.unitPrice} /> / {unit}
            <CaretDownIcon size={14} weight="bold" className={isOpen ? "rotate-180" : ""} />
          </span>
        </button>
        <span className="text-end">
          <Money paisa={total.net} className="font-semibold" />
          {total.discount > 0 && <Money paisa={total.gross} className="block text-sm text-soft line-through" />}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-1.5">
        <StepButton label={t("less", { item: name })} onClick={() => step(-1000)}>
          <MinusIcon size={18} weight="bold" />
        </StepButton>
        <NumberBox
          label={t("quantity")}
          text={formatQuantity(line.quantity)}
          read={(text) => {
            const quantity = parseQuantity(text);
            return quantity && (hasParts || quantity % 1000 === 0) ? quantity : null;
          }}
          onChange={(quantity) => bill.change(line.key, { quantity })}
        />
        <StepButton label={t("more", { item: name })} onClick={() => step(1000)}>
          <PlusIcon size={18} weight="bold" />
        </StepButton>
        <span className="text-sm text-soft">{unit}</span>
        <button
          type="button"
          aria-label={t("removeItem", { item: name })}
          onClick={() => bill.remove(line.key)}
          className="ms-auto grid h-11 w-11 place-items-center rounded-xl text-soft hover:bg-owed-tint hover:text-owed"
        >
          <TrashIcon size={20} />
        </button>
      </div>

      {isShort && (
        <p role="alert" className="mt-2 rounded-lg bg-owed-tint px-3 py-1.5 text-sm font-medium text-owed">
          {item.stock > 0 ? t("onlyLeft", { count: `${formatQuantity(item.stock)} ${tItems(`short_${item.unit}`)}` }) : t("outOfStock")}
        </p>
      )}

      {isOpen && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {item.packs.length > 0 && (
            <SelectField
              className="col-span-2"
              label={t("soldAs")}
              value={line.packId ?? ""}
              onChange={(event) => bill.changePack(line.key, event.target.value || null)}
              options={[
                { value: "", label: t("single", { unit: tItems(`unit_${item.unit}`) }) },
                ...item.packs.map((one) => ({ value: one.id, label: `${one.name} (${formatQuantity(one.size)})` })),
              ]}
            />
          )}
          <TextChange
            key={`price-${line.packId}-${line.unitPrice}`}
            label={t("price")}
            disabled={!can("sales.discount")}
            start={amountText(line.unitPrice)}
            read={parseMoney}
            problem={tErrors("amountInvalid")}
            onChange={(unitPrice) => bill.change(line.key, { unitPrice })}
          />
          <TextChange
            label={t("lineDiscount")}
            disabled={!can("sales.discount")}
            hint={t("discountHint")}
            start={discountText(line.discount)}
            read={(text) => {
              const discount = parseDiscount(text);
              return discount === undefined ? null : { discount };
            }}
            problem={tErrors("amountInvalid")}
            onChange={({ discount }) => bill.change(line.key, { discount })}
          />
        </div>
      )}
    </li>
  );
}

function discountText(discount: Discount | null): string {
  if (!discount) return "";
  return discount.kind === "amount" ? amountText(discount.amount) : `${amountText(discount.rate)}%`;
}

function StepButton({ label, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button type="button" aria-label={label} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line-strong hover:border-ink" {...props} />
  );
}

/** A small box for the quantity. A wrong number goes back to the last right one. */
function NumberBox(props: { label: string; text: string; read: (text: string) => number | null; onChange: (value: number) => void }) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <input
      aria-label={props.label}
      inputMode="decimal"
      dir="ltr"
      value={typed ?? props.text}
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        setTyped(event.target.value);
        const value = props.read(event.target.value);
        if (value) props.onChange(value);
      }}
      onBlur={() => setTyped(null)}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
      className="h-11 w-18 rounded-xl border border-line-strong bg-surface text-center font-semibold tabular-nums"
    />
  );
}

/** A field that changes the bill while typing, and says so when it is not a number. */
function TextChange<T>(props: {
  label: string;
  hint?: string;
  start: string;
  disabled?: boolean;
  read: (text: string) => T | null;
  problem: string;
  onChange: (value: T) => void;
}) {
  const [text, setText] = useState(props.start);
  const value = props.read(text);
  return (
    <Field
      label={props.label}
      hint={props.hint}
      error={value === null ? props.problem : undefined}
      value={text}
      disabled={props.disabled}
      inputMode="decimal"
      dir="ltr"
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        if (value !== null && text !== props.start) props.onChange(value);
      }}
    />
  );
}
