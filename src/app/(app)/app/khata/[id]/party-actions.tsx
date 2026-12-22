"use client";

import { PrinterIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { useShop } from "@/components/app/shop";
import { reminderMessage } from "@/components/receipt/share";
import { openWhatsapp } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { RecordDialog } from "@/components/ui/record-form";
import type { MethodKind } from "@/shared/payments";
import { PartyDialog, type SavedParty } from "../party-dialog";

type PartyActionsProps = {
  party: SavedParty & { balance: number };
  methods: { id: string; name: string; kind: MethodKind }[];
  priceLists: { id: string; name: string }[];
};

export function PartyActions({ party, methods, priceLists }: PartyActionsProps) {
  const t = useTranslations("Khata");
  const tCommon = useTranslations("Common");
  const { business, can, isReadOnly } = useShop();
  const canPay = can("khata.settle") && !isReadOnly;

  /** The likely direction comes first and has the amount filled in. */
  const theyOwe = party.balance > 0 || (party.balance === 0 && party.isCustomer);
  const directions = theyOwe ? (["in", "out"] as const) : (["out", "in"] as const);

  return (
    <div className="no-print flex flex-wrap gap-2.5">
      <Button onClick={() => window.print()}>
        <PrinterIcon size={20} />
        {t("statement")}
      </Button>
      {party.balance > 0 && (
        <Button onClick={() => openWhatsapp(party.phone, reminderMessage(business, party))}>
          <WhatsappLogoIcon size={20} />
          {t("remind")}
        </Button>
      )}
      {can("parties.edit") && !isReadOnly && <PartyDialog saved={party} priceLists={priceLists} />}
      {canPay &&
        directions.toReversed().map((direction) => {
          const isFirst = direction === directions[0];
          return (
            <RecordDialog
              key={direction}
              title={t(direction === "in" ? "receiveFrom" : "giveTo", { name: party.name })}
              button={t(direction === "in" ? "receive" : "give")}
              buttonProps={{ look: isFirst ? "main" : "second" }}
              path="/api/v1/payments/khata"
              initial={{ methodId: methods[0]?.id, amount: isFirst && party.balance !== 0 ? Math.abs(party.balance) : null }}
              toBody={(values) => ({ ...values, id: uuidv7(), partyId: party.id, direction })}
              fields={[
                { name: "amount", label: tCommon("amount"), kind: "money", required: true, half: true },
                { name: "methodId", label: t("howPaid"), kind: "select", required: true, half: true, options: methods.map((method) => ({ value: method.id, label: method.name })) },
                { name: "note", label: tCommon("note") },
              ]}
            />
          );
        })}
    </div>
  );
}
