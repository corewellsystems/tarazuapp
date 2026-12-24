"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, SelectField } from "@/components/ui/field";
import { RecordDialog } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import type { BuiltInAccount } from "@/server/services/accounts";
import { today } from "@/shared/dates";
import { formatMoney, parseMoney } from "@/shared/money";
import { accountTypes } from "@/shared/payments";

type Account = { account: string; name: string | null };
type Line = { key: string; account: string; debit: string; credit: string };

export function AddAccount() {
  const t = useTranslations("Accounts");
  return (
    <RecordDialog
      title={t("addAccount")}
      button={t("addAccount")}
      path="/api/v1/accounts/custom"
      initial={{ type: "liability" }}
      fields={[
        { name: "name", label: t("accountName"), required: true },
        { name: "type", label: t("accountType"), kind: "select", required: true, options: accountTypes.map((type) => ({ value: type, label: t(`type_${type}`) })) },
      ]}
    />
  );
}

export function JournalButton({ accounts }: { accounts: Account[] }) {
  const t = useTranslations("Accounts");
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <Button look="main" onClick={() => setOpen(true)}>
        {t("addEntry")}
      </Button>
      <Dialog open={isOpen} onClose={() => setOpen(false)} title={t("addEntry")} size="wide">
        <JournalForm accounts={accounts} onDone={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

const newLine = (): Line => ({ key: uuidv7(), account: "", debit: "", credit: "" });
const readAmount = (text: string) => (text.trim() === "" ? 0 : parseMoney(text));

/** Debit on one side, credit on the other. It can be saved only when they are equal. */
function JournalForm({ accounts, onDone }: { accounts: Account[]; onDone: () => void }) {
  const t = useTranslations("Accounts");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [day, setDay] = useState(today());
  const [note, setNote] = useState("");
  const [lines, setLines] = useState<Line[]>(() => [newLine(), newLine()]);

  const read = lines.map((line) => ({ account: line.account, debit: readAmount(line.debit), credit: readAmount(line.credit) }));
  const difference = read.reduce((sum, line) => sum + (line.debit ?? 0) - (line.credit ?? 0), 0);
  const isReady = note.trim() !== "" && difference === 0 && read.every((line) => line.account && line.debit !== null && line.credit !== null && (line.debit === 0) !== (line.credit === 0));
  const change = (key: string, patch: Partial<Line>) => setLines((old) => old.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  const options = accounts.map((one) => ({ value: one.account, label: one.name ?? t(`account_${one.account as BuiltInAccount}`) }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const done = await save("POST", "/api/v1/accounts/journal", { id: uuidv7(), day, note, lines: read });
    if (done === null) return;
    toast(tCommon("saved"));
    onDone();
  }

  return (
    <form onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label={t("what")} value={note} onChange={(event) => setNote(event.target.value)} />
        <Field label={t("day")} type="date" max={today()} value={day} onChange={(event) => setDay(event.target.value || today())} />
      </div>
      <ul className="mt-5 space-y-3">
        {lines.map((line) => (
          <li key={line.key} className="grid grid-cols-2 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <SelectField
              className="col-span-2 sm:col-span-1"
              label={t("account")}
              emptyLabel={tCommon("choose")}
              value={line.account}
              onChange={(event) => change(line.key, { account: event.target.value })}
              options={options}
            />
            <Field label={t("debit")} inputMode="decimal" dir="ltr" value={line.debit} onChange={(event) => change(line.key, { debit: event.target.value, credit: "" })} />
            <Field label={t("credit")} inputMode="decimal" dir="ltr" value={line.credit} onChange={(event) => change(line.key, { credit: event.target.value, debit: "" })} />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <Button look="quiet" size="small" onClick={() => setLines((old) => [...old, newLine()])}>
          {t("addLine")}
        </Button>
        {difference !== 0 && <p className="font-medium text-owed">{t("notEqual", { amount: formatMoney(Math.abs(difference)) })}</p>}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <Button type="submit" look="main" className="mt-5 w-full" disabled={!isReady || isSaving}>
        {isSaving ? tCommon("saving") : tCommon("save")}
      </Button>
    </form>
  );
}
