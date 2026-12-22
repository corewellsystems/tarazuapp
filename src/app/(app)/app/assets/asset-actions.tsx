"use client";

import { useTranslations } from "next-intl";
import { uuidv7 } from "uuidv7";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { RecordDialog } from "@/components/ui/record-form";
import { today } from "@/shared/dates";

type Method = { id: string; name: string };
const toOptions = (methods: Method[]) => methods.map((method) => ({ value: method.id, label: method.name }));

export function AddAsset({ methods }: { methods: Method[] }) {
  const t = useTranslations("Assets");
  return (
    <RecordDialog
      title={t("add")}
      button={t("add")}
      buttonProps={{ look: "main" }}
      path="/api/v1/assets"
      initial={{ boughtOn: today(), lifeYears: 5 }}
      toBody={(values) => ({ ...values, id: uuidv7() })}
      fields={[
        { name: "name", label: t("name"), required: true },
        { name: "cost", label: t("cost"), kind: "money", required: true, half: true },
        { name: "boughtOn", label: t("boughtOn"), kind: "date", required: true, half: true },
        { name: "lifeYears", label: t("lifeYears"), kind: "number", required: true, half: true },
        { name: "scrapValue", label: t("scrapValue"), hint: t("scrapHint"), kind: "money", half: true },
        { name: "methodId", label: t("paidFrom"), hint: t("paidFromHint"), kind: "select", options: toOptions(methods) },
      ]}
    />
  );
}

export function AssetActions({ id, methods }: { id: string; methods: Method[] }) {
  const t = useTranslations("Assets");
  const tCommon = useTranslations("Common");
  return (
    <div className="flex justify-end gap-2">
      <RecordDialog
        title={t("dispose")}
        button={t("dispose")}
        buttonProps={{ size: "small" }}
        path={`/api/v1/assets/${id}/dispose`}
        initial={{ disposedOn: today(), methodId: methods[0]?.id }}
        fields={[
          { name: "disposedOn", label: t("disposedOn"), kind: "date", required: true },
          { name: "amount", label: t("amount"), hint: t("amountHint"), kind: "money", half: true },
          { name: "methodId", label: t("receivedIn"), kind: "select", half: true, options: toOptions(methods) },
        ]}
      />
      <ConfirmButton look="quiet" size="small" title={`${t("cancel")}?`} text={t("cancelText")} confirmLabel={tCommon("remove")} path={`/api/v1/assets/${id}/cancel`} asksReason>
        {t("cancel")}
      </ConfirmButton>
    </div>
  );
}
