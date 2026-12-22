"use client";

import { UserPlusIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { RecordForm } from "@/components/ui/record-form";
import type { PartyRow } from "@/server/services/parties";
import { Balance } from "./balance";

export type PickedParty = Pick<PartyRow, "id" | "name" | "phone" | "balance" | "priceListId" | "creditDays">;

type PartyPickerProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  parties: PartyRow[];
  onPick: (party: PickedParty) => void;
};

/** Finds a customer by name or mobile, or adds a new one without leaving the bill. */
export function PartyPicker({ open, onClose, title, parties, onPick }: PartyPickerProps) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const tKhata = useTranslations("Khata");
  const [search, setSearch] = useState("");
  const [isAdding, setAdding] = useState(false);
  const [newId, setNewId] = useState("");

  const text = search.trim().toLowerCase();
  const digits = text.replace(/\D/g, "");
  const found = parties
    .filter((party) => party.active)
    .filter((party) => !text || party.name.toLowerCase().includes(text) || (digits.length > 2 && party.phone?.includes(digits)))
    .slice(0, 50);

  function close() {
    setSearch("");
    setAdding(false);
    onClose();
  }

  return (
    <Dialog open={open} onClose={close} title={isAdding ? t("newCustomer") : title}>
      {isAdding ? (
        <RecordForm
          path="/api/v1/parties/quick"
          initial={/^\d/.test(search) ? { phone: search } : { name: search }}
          toBody={(values) => ({ ...values, id: newId })}
          fields={[
            { name: "name", label: tKhata("name"), required: true },
            { name: "phone", label: tKhata("phone"), kind: "phone" },
          ]}
          onSaved={(_saved, { name, phone }) => {
            onPick({ id: newId, name: String(name), phone: phone as string | null, balance: 0, priceListId: null, creditDays: null });
            close();
          }}
        />
      ) : (
        <>
          <Field label={t("findCustomer")} value={search} onChange={(event) => setSearch(event.target.value)} autoFocus />
          <ul className="mt-3 max-h-80 divide-y divide-line overflow-y-auto rounded-xl border border-line">
            {found.map((party) => (
              <li key={party.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-2 text-start hover:bg-canvas"
                  onClick={() => {
                    onPick(party);
                    close();
                  }}
                >
                  <span>
                    <span className="block font-semibold">{party.name}</span>
                    {party.phone && (
                      <bdi dir="ltr" className="text-sm text-soft">
                        {party.phone}
                      </bdi>
                    )}
                  </span>
                  <Balance paisa={party.balance} />
                </button>
              </li>
            ))}
            {found.length === 0 && <li className="px-4 py-6 text-center text-soft">{tCommon("nothingFound")}</li>}
          </ul>
          <Button
            className="mt-3 w-full"
            onClick={() => {
              setNewId(uuidv7());
              setAdding(true);
            }}
          >
            <UserPlusIcon size={20} />
            {t("newCustomer")}
          </Button>
        </>
      )}
    </Dialog>
  );
}
