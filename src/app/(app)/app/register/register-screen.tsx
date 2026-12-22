"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Badge, Empty, Figure, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { RecordDialog } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { When } from "@/components/ui/when";
import { useErrorText, useSave } from "@/lib/api";
import { useWaitingBills } from "@/lib/outbox";
import type { Shift } from "@/server/services/register";
import { amountText, formatMoney, parseMoney } from "@/shared/money";
import type { money as moneyTexts } from "@/messages/khata";

type RegisterScreenProps = { current: Shift | null; past: Shift[]; seesExpected: boolean };

export function RegisterScreen({ current, past, seesExpected }: RegisterScreenProps) {
  const t = useTranslations("Register");
  const { counter, isReadOnly } = useShop();
  const [isCounting, setCounting] = useState(false);

  return (
    <>
      <PageHeader title={t("title")} text={`${t("counter")} ${counter.code}`}>
        {current && !isReadOnly && (
          <Button look="main" onClick={() => setCounting(true)}>
            {t("close")}
          </Button>
        )}
      </PageHeader>

      {current ? (
        <OpenDrawer shift={current} seesExpected={seesExpected} />
      ) : (
        <Panel className="max-w-xl p-6">
          <p className="text-lg">{t("text")}</p>
          <div className="mt-5">
            <RecordDialog
              title={t("open")}
              button={t("open")}
              buttonProps={{ look: "main", disabled: isReadOnly }}
              path="/api/v1/register"
              toBody={(values) => ({ ...values, id: uuidv7() })}
              fields={[{ name: "openingCash", label: t("openingCash"), kind: "money" }]}
            />
          </div>
        </Panel>
      )}

      {seesExpected && <PastDrawers past={past} />}

      {current && (
        <Dialog open={isCounting} onClose={() => setCounting(false)} title={t("closeTitle")}>
          <CountForm shift={current} seesExpected={seesExpected} onDone={() => setCounting(false)} />
        </Dialog>
      )}
    </>
  );
}

function OpenDrawer({ shift, seesExpected }: { shift: Shift; seesExpected: boolean }) {
  const t = useTranslations("Register");
  const tMoney = useTranslations("Money");
  return (
    <>
      <p className="mb-4">
        <Badge tone="good">
          {t("opened")}: <When at={shift.openedAt} time />
        </Badge>{" "}
        {shift.openedBy && t("by", { name: shift.openedBy })}
      </p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label={t("bills")}>{shift.billCount}</Figure>
        <Figure label={t("sold")}>
          <Money paisa={shift.billTotal} />
        </Figure>
        {seesExpected && (
          <Figure label={t("shouldBe")}>
            <Money paisa={shift.expectedCash} />
          </Figure>
        )}
      </div>
      {seesExpected && (
        <Panel className="mt-5 max-w-xl">
          <dl className="divide-y divide-line">
            <PartRow name={t("openingCash")} paisa={shift.openingCash} />
            {shift.parts.map((part) => (
              <PartRow key={`${part.kind}-${part.method}`} name={`${tMoney(`kind_${part.kind}` as keyof typeof moneyTexts)}, ${part.method}`} paisa={part.amount} />
            ))}
          </dl>
        </Panel>
      )}
    </>
  );
}

function PartRow({ name, paisa }: { name: string; paisa: number }) {
  return (
    <div className="flex justify-between px-5 py-3">
      <dt>{name}</dt>
      <dd>
        <Money paisa={paisa} className={paisa < 0 ? "text-owed" : ""} />
      </dd>
    </div>
  );
}

const notes = [5000, 1000, 500, 100, 50, 20, 10];

/** Counts by note, so nobody needs a calculator. The total can also be typed. */
function CountForm({ shift, seesExpected, onDone }: { shift: Shift; seesExpected: boolean; onDone: () => void }) {
  const t = useTranslations("Register");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [pieces, setPieces] = useState<Record<number, string>>({});
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const tOffline = useTranslations("Offline");
  const waiting = useWaitingBills(useShop().business.id).length;

  const counted = text.trim() ? parseMoney(text) : null;

  function countNotes(value: number, typed: string) {
    const next = { ...pieces, [value]: typed.replace(/\D/g, "") };
    setPieces(next);
    const rupees = notes.reduce((sum, one) => sum + one * Number(next[one] || 0), 0);
    setText(amountText(rupees * 100));
  }

  async function close() {
    if (counted === null) return;
    const done = await save("POST", `/api/v1/register/${shift.id}/close`, { countedCash: counted, note: note.trim() || null });
    if (done === null) return;
    toast(t("closed"));
    onDone();
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void close();
      }}
    >
      <p className="mb-2 font-medium">{t("countHelp")}</p>
      <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
        {notes.map((value) => (
          <label key={value} className="flex items-center justify-between gap-2" dir="ltr">
            <span className="tabular-nums">{value} ×</span>
            <input
              inputMode="numeric"
              value={pieces[value] ?? ""}
              onChange={(event) => countNotes(value, event.target.value)}
              className="h-11 w-18 rounded-xl border border-line-strong text-center font-semibold"
            />
          </label>
        ))}
      </div>
      <Field
        className="mt-4"
        label={t("counted")}
        error={text.trim() && counted === null ? tErrors("amountInvalid") : undefined}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setPieces({});
        }}
        inputMode="decimal"
        dir="ltr"
      />
      {seesExpected && counted !== null && (
        <p className="mt-3 flex items-baseline justify-between rounded-2xl bg-canvas px-4 py-3">
          <span>
            {t("shouldBe")}: <Money paisa={shift.expectedCash} />
          </span>
          <Difference paisa={counted - shift.expectedCash} />
        </p>
      )}
      <Field className="mt-4" label={tCommon("note")} optionalText={tCommon("optional")} value={note} onChange={(event) => setNote(event.target.value)} />
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      {waiting > 0 && <p className="mt-3 rounded-xl bg-brass-tint px-4 py-2.5">{tOffline("closeFirst", { count: waiting })}</p>}
      <Button type="submit" look="main" className="mt-5 w-full" disabled={isSaving || counted === null || waiting > 0}>
        {t("close")}
      </Button>
    </form>
  );
}

function Difference({ paisa }: { paisa: number }) {
  const t = useTranslations("Register");
  if (paisa === 0) return <span className="font-semibold text-paid">{t("exact")}</span>;
  return (
    <span className={`font-semibold ${paisa < 0 ? "text-owed" : "text-paid"}`}>
      {t(paisa < 0 ? "short" : "extra", { amount: formatMoney(Math.abs(paisa)) })}
    </span>
  );
}

function PastDrawers({ past }: { past: Shift[] }) {
  const t = useTranslations("Register");
  return (
    <Panel title={t("past")} className="mt-6">
      {past.length === 0 ? (
        <Empty text={t("noPast")} />
      ) : (
        <Table
          rows={past}
          rowKey={(shift) => shift.id}
          columns={[
            { title: t("closedAt"), cell: (shift) => <When at={shift.closedAt!} time /> },
            { title: t("counter"), cell: (shift) => shift.counter, wideOnly: true },
            { title: t("sold"), number: true, cell: (shift) => <Money paisa={shift.billTotal} /> },
            { title: t("expected"), number: true, wideOnly: true, cell: (shift) => <Money paisa={shift.expectedCash} /> },
            { title: t("countedShort"), number: true, cell: (shift) => <Money paisa={shift.countedCash ?? 0} /> },
            { title: t("difference"), number: true, cell: (shift) => <Difference paisa={(shift.countedCash ?? 0) - shift.expectedCash} /> },
          ]}
        />
      )}
    </Panel>
  );
}
