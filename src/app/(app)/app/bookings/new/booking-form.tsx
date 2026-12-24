"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { ItemSearch } from "@/components/app/item-search";
import { PartyPicker } from "@/components/app/party-picker";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import type { PickedParty } from "@/logic/use-bill";
import { useErrorText } from "@/logic/use-error-text";
import type { CatalogItem } from "@/server/services/items";
import type { PartyRow } from "@/server/services/parties";
import { addDays, today } from "@/shared/dates";
import { amountText, formatQuantity, lineTotal, parseMoney, parseQuantity } from "@/shared/money";
import { priceFor } from "@/shared/price";

type Line = { key: string; item: CatalogItem; packId: string | null; quantity: string; price: string };
type BookingFormProps = { items: CatalogItem[]; customers: PartyRow[]; workers: { id: string; name: string }[] };

export function BookingForm({ items, customers, workers }: BookingFormProps) {
  const t = useTranslations("Delivery");
  const tItems = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const router = useRouter();
  const toast = useToast();
  const { save, isSaving, error } = useSave();

  const [customer, setCustomer] = useState<PickedParty | null>(null);
  const [isPicking, setPicking] = useState(false);
  const [bookerId, setBookerId] = useState(workers[0]!.id);
  const [deliverOn, setDeliverOn] = useState(addDays(today(), 1));
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>([]);

  const read = lines.map((line) => ({ line, quantity: parseQuantity(line.quantity) || null, price: parseMoney(line.price) }));
  const total = read.reduce((sum, { quantity, price }) => sum + lineTotal({ unitPrice: price ?? 0, quantity: quantity ?? 0 }).net, 0);
  const isReady = customer !== null && read.length > 0 && read.every(({ quantity, price }) => quantity !== null && price !== null);

  const add = (item: CatalogItem, packId: string | null) =>
    setLines((old) => [...old, { key: uuidv7(), item, packId, quantity: "1", price: amountText(priceFor(item, packId, customer?.priceListId)) }]);
  const change = (key: string, patch: Partial<Line>) => setLines((old) => old.map((line) => (line.key === key ? { ...line, ...patch } : line)));

  function pickCustomer(party: PickedParty) {
    setCustomer(party);
    // Someone on a price list gets their own rates.
    setLines((old) => old.map((line) => ({ ...line, price: amountText(priceFor(line.item, line.packId, party.priceListId)) })));
  }

  async function submit() {
    const done = await save("POST", "/api/v1/bookings", {
      id: uuidv7(),
      bookerId,
      partyId: customer!.id,
      deliverOn,
      note: note.trim() || null,
      lines: read.map(({ line, quantity, price }) => ({ itemId: line.item.id, packId: line.packId, quantity, unitPrice: price })),
    });
    if (done === null) return;
    toast(tCommon("saved"));
    router.replace("/app/bookings");
  }

  return (
    <div className="max-w-3xl space-y-4">
      <Panel className="grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="mb-1 font-medium">{t("customer")}</p>
          <Button className="w-full" look={customer ? "second" : "dark"} onClick={() => setPicking(true)}>
            {customer?.name ?? t("chooseCustomer")}
          </Button>
        </div>
        <SelectField label={t("booker")} value={bookerId} onChange={(event) => setBookerId(event.target.value)} options={workers.map((one) => ({ value: one.id, label: one.name }))} />
        <Field label={t("deliverOn")} type="date" min={today()} value={deliverOn} onChange={(event) => setDeliverOn(event.target.value || today())} />
      </Panel>
      <PartyPicker open={isPicking} onClose={() => setPicking(false)} title={t("chooseCustomer")} parties={customers} onPick={pickCustomer} />

      <ItemSearch label={t("noLines")} items={items} onPick={add} />

      <Panel>
        {lines.length === 0 ? (
          <p className="px-5 py-10 text-center text-soft">{t("noLines")}</p>
        ) : (
          <ul className="divide-y divide-line">
            {read.map(({ line, quantity, price }) => (
              <li key={line.key} className="relative grid grid-cols-2 items-end gap-3 px-5 py-3.5 sm:grid-cols-[2fr_1.2fr_1fr_1fr_auto]">
                <p className="col-span-2 pe-10 self-center font-semibold sm:col-span-1 sm:pe-0">{line.item.name}</p>
                <SelectField
                  label={tItems("unit")}
                  value={line.packId ?? ""}
                  onChange={(event) => {
                    const packId = event.target.value || null;
                    change(line.key, { packId, price: amountText(priceFor(line.item, packId, customer?.priceListId)) });
                  }}
                  options={[
                    { value: "", label: tItems(`unit_${line.item.unit}`) },
                    ...line.item.packs.map((pack) => ({ value: pack.id, label: `${pack.name} (${formatQuantity(pack.size)})` })),
                  ]}
                />
                <Field label={t("quantity")} aria-invalid={quantity === null} inputMode="decimal" dir="ltr" value={line.quantity} onChange={(event) => change(line.key, { quantity: event.target.value })} />
                <Field label={t("price")} aria-invalid={price === null} inputMode="decimal" dir="ltr" value={line.price} onChange={(event) => change(line.key, { price: event.target.value })} />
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

      <Field label={tCommon("note")} optionalText={tCommon("optional")} value={note} onChange={(event) => setNote(event.target.value)} />
      {error && (
        <p role="alert" className="rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg">
          {t("value")} <Money paisa={total} className="ms-2 text-2xl font-bold" />
        </p>
        <Button look="main" disabled={!isReady || isSaving} onClick={submit}>
          {isSaving ? tCommon("saving") : t("saveOrder")}
        </Button>
      </div>
    </div>
  );
}
