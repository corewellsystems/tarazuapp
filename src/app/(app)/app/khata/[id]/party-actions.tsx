"use client";

import { PrinterIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import { reminderMessage } from "@/components/receipt/share";
import { openWhatsapp } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { RecordDialog } from "@/components/ui/record-form";
import { printPage } from "@/lib/mobile-app";
import { khataPaymentForm, likelyDirections, type SavedParty } from "@/logic/khata-forms";
import type { MethodKind } from "@/shared/payments";
import { PartyDialog } from "../party-dialog";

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

  const directions = likelyDirections(party);

  return (
    <div className="no-print flex flex-wrap gap-2.5">
      <Button onClick={printPage}>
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
              {...khataPaymentForm({ say: t, common: tCommon, party, direction, methods })}
            />
          );
        })}
    </div>
  );
}
