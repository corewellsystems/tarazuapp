"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { uuidv7 } from "uuidv7";
import { ItemSearch } from "@/components/app/item-search";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import type { CatalogItem } from "@/server/services/items";
import type { PartyRow } from "@/server/services/parties";
import { startOf, today } from "@/shared/dates";
import { formatQuantity, lineTotal, parseDiscount, parseMoney, parseQuantity, purchaseTotals } from "@/shared/money";
import type { MethodKind } from "@/shared/payments";
import { PartyDialog } from "../../khata/party-dialog";

type Line = { key: string; item: CatalogItem; packId: string | null; quantity: string; cost: string };
type PurchaseFormProps = {
  items: CatalogItem[];
  suppliers: PartyRow[];
  methods: { id: string; name: string; kind: MethodKind }[];
  priceLists: { id: string; name: string }[];
};

/** Enters a supplier's bill the way it is written on paper: items first, then the totals. */
export function PurchaseForm({ items, suppliers, methods, priceLists }: PurchaseFormProps) {
  const t = useTranslations("Purchase");
  const tItems = useTranslations("Items");
  const tErrors = useTranslations("Errors");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const router = useRouter();
  const toast = useToast();
  const { save, isSaving, error } = useSave<{ id: string }>();

  const [lines, setLines] = useState<Line[]>([]);
  const [people, setPeople] = useState(suppliers.map(({ id, name }) => ({ id, name })));
  const [partyId, setPartyId] = useState("");
  const [supplierBill, setSupplierBill] = useState("");
  const [day, setDay] = useState(today());
  const [discountText, setDiscountText] = useState("");
  const [chargesText, setChargesText] = useState("");
  const [paidText, setPaidText] = useState("");
  const [methodId, setMethodId] = useState(methods[0]?.id ?? "");
  const [dueOn, setDueOn] = useState("");

  // Coming back from adding a new item, it must be in the list.
  useEffect(() => {
    window.addEventListener("focus", router.refresh);
    return () => window.removeEventListener("focus", router.refresh);
  }, [router]);

  const read = lines.map((line) => ({ line, quantity: parseQuantity(line.quantity) || null, cost: parseMoney(line.cost) }));
  const discount = parseDiscount(discountText);
  const charges = chargesText.trim() ? parseMoney(chargesText) : 0;
  const totals = purchaseTotals({
    lines: read.map(({ quantity, cost }) => ({ unitPrice: cost ?? 0, quantity: quantity ?? 0 })),
    discount: discount ?? undefined,
    charges: charges ?? 0,
  });
  // Without a supplier the bill must be paid in full, so that is filled in.
  const paid = paidText.trim() ? parseMoney(paidText) : partyId ? 0 : totals.grandTotal;
  const balance = totals.grandTotal - (paid ?? 0);
  const isReady =
    lines.length > 0 && read.every(({ quantity, cost }) => quantity !== null && cost !== null) && discount !== undefined && charges !== null && paid !== null && balance >= 0;

  function add(item: CatalogItem, packId: string | null) {
    setLines((old) => [...old, { key: uuidv7(), item, packId, quantity: "1", cost: "" }]);
  }
  const change = (key: string, patch: Partial<Line>) => setLines((old) => old.map((line) => (line.key === key ? { ...line, ...patch } : line)));

  async function submit() {
    const id = uuidv7();
    const saved = await save("POST", "/api/v1/purchases", {
      id,
      partyId: partyId || null,
      supplierBill: supplierBill.trim() || null,
      lines: read.map(({ line, quantity, cost }) => ({ itemId: line.item.id, packId: line.packId, quantity, unitPrice: cost })),
      discount: discount ?? null,
      charges,
      payments: paid ? [{ methodId, amount: paid }] : [],
      dueOn: balance > 0 && dueOn ? dueOn : null,
      // An older bill is dated at noon of that day. Today's keeps the real time.
      ...(day === today() ? {} : { purchasedAt: new Date(startOf(day).getTime() + 12 * 60 * 60 * 1000).toISOString() }),
    });
    if (saved === null) return;
    toast(tCommon("saved"));
    router.replace(`/app/purchases/${id}`);
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <Panel className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="flex items-end gap-2 sm:col-span-2">
            <SelectField
              className="flex-1"
              label={t("supplier")}
              value={partyId}
              onChange={(event) => setPartyId(event.target.value)}
              emptyLabel={t("noSupplier")}
              options={people.map((one) => ({ value: one.id, label: one.name }))}
            />
            <PartyDialog
              side="supplier"
              priceLists={priceLists}
              onSaved={(party) => {
                setPeople((old) => [...old, party]);
                setPartyId(party.id);
              }}
            />
          </div>
          <Field label={t("supplierBill")} value={supplierBill} onChange={(event) => setSupplierBill(event.target.value)} dir="ltr" />
          <Field label={t("purchasedOn")} type="date" max={today()} value={day} onChange={(event) => setDay(event.target.value || today())} />
        </Panel>

        <ItemSearch label={t("addItem")} items={items} onPick={add} />
        <p>
          {/* In a tab of its own, so what is typed here stays. */}
          <a href="/app/items/new" target="_blank" className="text-sm font-medium underline underline-offset-4">
            {t("newItem")}
          </a>
        </p>

        <Panel>
          {lines.length === 0 ? (
            <p className="px-5 py-10 text-center text-soft">{t("noLines")}</p>
          ) : (
            <ul className="divide-y divide-line">
              {read.map(({ line, quantity, cost }) => (
                <li key={line.key} className="relative grid grid-cols-2 items-start gap-3 px-4 py-3.5 sm:grid-cols-[2fr_1.2fr_1fr_1fr_1fr_auto] sm:items-end">
                  <p className="col-span-2 pe-10 self-center font-semibold sm:col-span-1 sm:pe-0">{line.item.name}</p>
                  <SelectField
                    label={t("boughtAs")}
                    value={line.packId ?? ""}
                    onChange={(event) => change(line.key, { packId: event.target.value || null })}
                    options={[
                      { value: "", label: tItems(`unit_${line.item.unit}`) },
                      ...line.item.packs.map((pack) => ({ value: pack.id, label: `${pack.name} (${formatQuantity(pack.size)})` })),
                    ]}
                  />
                  <Field
                    label={t("quantity")}
                    aria-invalid={quantity === null}
                    inputMode="decimal"
                    dir="ltr"
                    value={line.quantity}
                    onChange={(event) => change(line.key, { quantity: event.target.value })}
                  />
                  <Field
                    label={t("unitCost")}
                    aria-invalid={line.cost.trim() !== "" && cost === null}
                    inputMode="decimal"
                    dir="ltr"
                    value={line.cost}
                    onChange={(event) => change(line.key, { cost: event.target.value })}
                  />
                  <p className="self-center pt-1 font-semibold sm:pt-7 sm:text-end">
                    <Money paisa={lineTotal({ unitPrice: cost ?? 0, quantity: quantity ?? 0 }).net} />
                  </p>
                  <button
                    type="button"
                    aria-label={`${tCommon("remove")}: ${line.item.name}`}
                    onClick={() => setLines((old) => old.filter((one) => one.key !== line.key))}
                    className="absolute end-2 top-1 grid h-12 w-11 place-items-center justify-self-end sm:static rounded-xl text-soft hover:bg-owed-tint hover:text-owed"
                  >
                    <TrashIcon size={20} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel className="space-y-4 p-5 xl:sticky xl:top-20">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label={t("discount")}
            error={discount === undefined ? tErrors("amountInvalid") : undefined}
            inputMode="decimal"
            dir="ltr"
            value={discountText}
            onChange={(event) => setDiscountText(event.target.value)}
          />
          <Field
            label={t("charges")}
            error={charges === null ? tErrors("amountInvalid") : undefined}
            inputMode="decimal"
            dir="ltr"
            value={chargesText}
            onChange={(event) => setChargesText(event.target.value)}
          />
        </div>
        <p className="text-sm text-soft">{t("chargesHint")}</p>
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <span className="text-lg font-semibold">{t("total")}</span>
          <Money paisa={totals.grandTotal} className="text-2xl font-bold" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label={t("paidNow")}
            error={paid === null ? tErrors("amountInvalid") : balance < 0 ? tErrors("fieldInvalid") : undefined}
            inputMode="decimal"
            dir="ltr"
            placeholder={partyId ? "0" : String(totals.grandTotal / 100)}
            value={paidText}
            onChange={(event) => setPaidText(event.target.value)}
          />
          <SelectField label={t("paidBy")} value={methodId} onChange={(event) => setMethodId(event.target.value)} options={methods.map((method) => ({ value: method.id, label: method.name }))} />
        </div>
        {balance > 0 && (
          <>
            <p className="flex justify-between rounded-xl bg-canvas px-4 py-2.5 font-medium">
              {t("toKhata")} <Money paisa={balance} className="text-owed" />
            </p>
            <Field label={t("dueOn")} optionalText={tCommon("optional")} type="date" min={today()} value={dueOn} onChange={(event) => setDueOn(event.target.value)} />
          </>
        )}
        {error && (
          <p role="alert" className="rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
            {errorText(error)}
          </p>
        )}
        <Button look="main" className="w-full" disabled={!isReady || isSaving} onClick={submit}>
          {isSaving ? tCommon("saving") : t("save")}
        </Button>
      </Panel>
    </div>
  );
}
