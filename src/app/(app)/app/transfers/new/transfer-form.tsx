"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { ItemSearch } from "@/components/app/item-search";
import { Quantity } from "@/components/app/quantity";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import type { CatalogItem } from "@/server/services/items";
import { parseQuantity } from "@/shared/money";

type Line = { item: CatalogItem; text: string };

export function TransferForm({ items }: { items: CatalogItem[] }) {
  const t = useTranslations("Transfer");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const router = useRouter();
  const toast = useToast();
  const { branch, branches } = useShop();
  const { save, isSaving, error } = useSave();
  const others = branches.filter((one) => one.id !== branch.id);
  const [toBranchId, setToBranchId] = useState(others[0]?.id ?? "");
  const [lines, setLines] = useState<Line[]>([]);
  const [note, setNote] = useState("");

  const read = lines.map((line) => {
    const quantity = parseQuantity(line.text) || null;
    return { ...line, quantity, isWrong: quantity === null || quantity > line.item.stock };
  });

  /** Scanning the same item again sends one more. */
  function add(item: CatalogItem) {
    setLines((old) =>
      old.some((line) => line.item.id === item.id)
        ? old.map((line) => (line.item.id === item.id ? { ...line, text: String(Number(line.text || 0) + 1) } : line))
        : [...old, { item, text: "1" }],
    );
  }

  async function submit() {
    const done = await save("POST", "/api/v1/stock/transfers", {
      id: uuidv7(),
      toBranchId,
      note: note.trim() || null,
      lines: read.map((line) => ({ itemId: line.item.id, quantity: line.quantity })),
    });
    if (done === null) return;
    toast(tCommon("saved"));
    router.replace("/app/transfers");
  }

  return (
    <div className="max-w-3xl space-y-4">
      <Panel className="grid gap-4 p-5 sm:grid-cols-2">
        <Field label={t("from")} value={branch.name} disabled />
        <SelectField label={t("to")} value={toBranchId} onChange={(event) => setToBranchId(event.target.value)} options={others.map((one) => ({ value: one.id, label: one.name }))} />
      </Panel>
      <ItemSearch label={t("find")} items={items} onPick={add} />
      <Panel>
        {lines.length === 0 ? (
          <p className="px-5 py-10 text-center text-soft">{t("noLines")}</p>
        ) : (
          <ul className="divide-y divide-line">
            {read.map((line) => (
              <li key={line.item.id} className="flex items-center gap-4 px-5 py-3">
                <span className="flex-1">
                  <span className="font-semibold">{line.item.name}</span>
                  <span className="block text-sm text-soft">
                    {t("inStock")}: <Quantity value={line.item.stock} unit={line.item.unit} />
                  </span>
                </span>
                <input
                  aria-label={`${t("sending")}: ${line.item.name}`}
                  aria-invalid={line.isWrong}
                  inputMode="decimal"
                  dir="ltr"
                  value={line.text}
                  onChange={(event) => setLines((old) => old.map((one) => (one.item.id === line.item.id ? { ...one, text: event.target.value } : one)))}
                  className="h-12 w-24 rounded-xl border border-line-strong text-center font-semibold aria-invalid:border-2 aria-invalid:border-owed"
                />
                <button
                  type="button"
                  aria-label={`${tCommon("remove")}: ${line.item.name}`}
                  onClick={() => setLines((old) => old.filter((one) => one.item.id !== line.item.id))}
                  className="grid h-11 w-11 place-items-center rounded-xl text-soft hover:bg-owed-tint hover:text-owed"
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
      <Button look="main" disabled={isSaving || lines.length === 0 || read.some((line) => line.isWrong)} onClick={submit}>
        {isSaving ? tCommon("saving") : t("save")}
      </Button>
    </div>
  );
}
