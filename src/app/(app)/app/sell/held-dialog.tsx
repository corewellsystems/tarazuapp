"use client";

import { TrashIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { When } from "@/components/ui/when";
import { callApi } from "@/lib/api";
import type { BillContent } from "@/logic/use-bill";

type HeldBill = { id: string; label: string; at: string; content: BillContent };

type HeldDialogProps = { open: boolean; onClose: () => void; onOpen: (content: BillContent) => void };

/** Bills put aside on any counter of this branch. Opening one takes it off the list. */
export function HeldDialog({ open, onClose, onOpen }: HeldDialogProps) {
  const t = useTranslations("Sale");
  return (
    <Dialog open={open} onClose={onClose} title={t("held")}>
      <HeldList
        onOpen={(content) => {
          onOpen(content);
          onClose();
        }}
      />
    </Dialog>
  );
}

function HeldList({ onOpen }: { onOpen: (content: BillContent) => void }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const [bills, setBills] = useState<HeldBill[] | null>(null);

  useEffect(() => {
    void callApi<HeldBill[]>("GET", "/api/v1/sales/held").then((result) => setBills(result.data ?? []));
  }, []);

  function drop(id: string) {
    setBills((old) => old?.filter((bill) => bill.id !== id) ?? null);
    return callApi("DELETE", `/api/v1/sales/held/${id}`);
  }

  if (!bills) return <p className="py-6 text-center text-soft">…</p>;
  if (bills.length === 0) return <p className="py-6 text-center text-soft">{t("noHeld")}</p>;
  return (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {bills.map((bill) => (
        <li key={bill.id} className="flex items-center">
          <button
            type="button"
            className="min-h-14 flex-1 px-4 py-2 text-start hover:bg-canvas"
            onClick={() => {
              void drop(bill.id);
              onOpen(bill.content);
            }}
          >
            <span className="block font-semibold">{bill.label}</span>
            <span className="text-sm text-soft">
              <When at={bill.at} time />
            </span>
          </button>
          <button type="button" aria-label={tCommon("remove")} onClick={() => drop(bill.id)} className="m-1.5 grid h-11 w-11 place-items-center rounded-xl text-soft hover:bg-owed-tint hover:text-owed">
            <TrashIcon size={20} />
          </button>
        </li>
      ))}
    </ul>
  );
}
