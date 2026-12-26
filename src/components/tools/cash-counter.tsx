"use client";

import { WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { openWhatsapp } from "@/lib/whatsapp";
import { notes } from "@/logic/use-cash-count";
import { cashTotal, formatMoney, parseMoney, profit } from "@/shared/money";
import { Answer, ToolBox } from "./box";

/** Counts a drawer by its notes, and says if it is short. */
export default function CashCounter() {
  const t = useTranslations("Tools");
  const [pieces, setPieces] = useState<Record<number, string>>({});
  const [coins, setCoins] = useState("");
  const [expected, setExpected] = useState("");

  const countOf = (note: number) => Number(pieces[note] || 0);
  const total = cashTotal(Object.fromEntries(notes.map((note) => [note, countOf(note)])), parseMoney(coins) ?? 0);
  const wanted = parseMoney(expected);
  const difference = wanted === null ? 0 : profit(total, wanted);

  function send() {
    const lines = notes.filter(countOf).map((note) => `${note} × ${countOf(note)} = ${formatMoney(cashTotal({ [note]: countOf(note) }))}`);
    openWhatsapp(null, [...lines, ...(parseMoney(coins) ? [`${t("coins")}: ${formatMoney(parseMoney(coins)!)}`] : []), `*${t("total")}: ${formatMoney(total)}*`].join("\n"));
  }

  return (
    <ToolBox>
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-2">
          {notes.map((note) => (
            <label key={note} className="flex items-center gap-3">
              <span className="w-24 font-semibold tabular-nums">
                <Money paisa={note * 100} />
              </span>
              <span aria-hidden>×</span>
              <input
                value={pieces[note] ?? ""}
                onChange={(event) => setPieces({ ...pieces, [note]: event.target.value.replace(/\D/g, "").slice(0, 6) })}
                inputMode="numeric"
                dir="ltr"
                placeholder="0"
                className="min-h-12 w-24 rounded-xl border border-line-strong bg-surface px-3.5 hover:border-soft"
              />
              <span className="ms-auto text-soft tabular-nums">
                <Money paisa={cashTotal({ [note]: countOf(note) })} />
              </span>
            </label>
          ))}
          <Field label={t("coins")} value={coins} onChange={(event) => setCoins(event.target.value)} inputMode="numeric" dir="ltr" className="pt-2" />
        </div>
        <div className="space-y-5">
          <Answer name={t("total")}>
            <Money paisa={total} />
          </Answer>
          <Field label={t("expected")} hint={t("expectedHint")} value={expected} onChange={(event) => setExpected(event.target.value)} inputMode="decimal" dir="ltr" />
          {wanted !== null && (
            <p aria-live="polite" className={`text-xl font-semibold ${difference < 0 ? "text-owed" : "text-paid"}`}>
              {difference === 0 ? t("cashRight") : t(difference < 0 ? "cashShort" : "cashExtra")} {difference !== 0 && <Money paisa={Math.abs(difference)} />}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button onClick={send} disabled={total === 0}>
              <WhatsappLogoIcon size={20} />
              {t("sendWhatsapp")}
            </Button>
            <Button
              look="quiet"
              onClick={() => {
                setPieces({});
                setCoins("");
                setExpected("");
              }}
            >
              {t("startAgain")}
            </Button>
          </div>
        </div>
      </div>
    </ToolBox>
  );
}
