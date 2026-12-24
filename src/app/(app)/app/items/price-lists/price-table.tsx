"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { RecordDialog } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import { amountText, parseMoney } from "@/shared/money";

export function AddPriceList() {
  const t = useTranslations("Items");
  const router = useRouter();
  return (
    <RecordDialog
      title={t("addPriceList")}
      button={t("addPriceList")}
      buttonProps={{ look: "main" }}
      path="/api/v1/price-lists"
      fields={[{ name: "name", label: t("priceListName"), required: true }]}
      onSaved={({ id }: { id: string }) => router.push(`/app/items/price-lists?list=${id}`)}
    />
  );
}

type Row = { id: string; name: string; salePrice: number; price: number | null };

export function PriceTable({ listId, rows }: { listId: string; rows: Row[] }) {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [typed, setTyped] = useState<Record<string, string>>({});

  const changes = Object.entries(typed).map(([itemId, text]) => ({ itemId, price: text.trim() ? parseMoney(text) : null, isWrong: Boolean(text.trim()) && parseMoney(text) === null }));
  const hasWrong = changes.some((change) => change.isWrong);

  async function saveAll() {
    const prices = changes.map(({ itemId, price }) => ({ itemId, price }));
    if ((await save("PATCH", `/api/v1/price-lists/${listId}`, { prices })) === null) return;
    setTyped({});
    toast(tCommon("saved"));
  }

  return (
    <>
      <Panel>
        <p className="px-5 pt-3 text-sm text-soft">{t("specialHint")}</p>
        <Table
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            { title: t("item"), cell: (row) => row.name },
            { title: t("normalPrice"), number: true, cell: (row) => <Money paisa={row.salePrice} /> },
            {
              title: t("specialPrice"),
              number: true,
              cell: (row) => {
                const text = typed[row.id] ?? (row.price === null ? "" : amountText(row.price));
                return (
                  <input
                    aria-label={`${t("specialPrice")}: ${row.name}`}
                    aria-invalid={Boolean(text.trim()) && parseMoney(text) === null}
                    inputMode="decimal"
                    dir="ltr"
                    value={text}
                    onChange={(event) => setTyped({ ...typed, [row.id]: event.target.value })}
                    className="h-10 w-28 rounded-lg border border-line-strong px-2.5 text-end aria-invalid:border-2 aria-invalid:border-owed"
                  />
                );
              },
            },
          ]}
        />
      </Panel>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      {changes.length > 0 && (
        <div className="sticky bottom-20 mt-4 md:bottom-4">
          <Button look="main" disabled={isSaving || hasWrong} onClick={saveAll} className="shadow-raised">
            {isSaving ? tCommon("saving") : tCommon("save")}
          </Button>
        </div>
      )}
    </>
  );
}
