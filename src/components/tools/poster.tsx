"use client";

import { PrinterIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Field, TextareaField } from "@/components/ui/field";
import { keep, useKept } from "@/lib/kept";
import { posterLines } from "@/messages/poster-lines";
import { ToolBox } from "./box";

const shopKey = "bill-maker:name";

/** An A4 notice about udhaar for the wall of a shop. */
export default function Poster() {
  const t = useTranslations("Tools");
  const { print, area } = usePrint();
  const shop = useKept(shopKey);
  const [text, setText] = useState<string>(posterLines[0]);

  return (
    <ToolBox>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <fieldset>
            <legend className="mb-3 text-xl font-semibold">{t("choosePoster")}</legend>
            <div lang="ur" dir="rtl" className="grid gap-2.5 sm:grid-cols-2">
              {posterLines.map((line) => (
                <button key={line} type="button" aria-pressed={line === text} onClick={() => setText(line)} className="min-h-14 rounded-xl border border-line-strong px-4 py-2 text-start leading-8 hover:border-ink aria-pressed:border-2 aria-pressed:border-ink aria-pressed:bg-cream-fade">
                  {line}
                </button>
              ))}
            </div>
          </fieldset>
          <TextareaField label={t("ownWords")} value={text} onChange={(event) => setText(event.target.value)} maxLength={120} dir="auto" />
          <Field label={t("shopName")} value={shop} onChange={(event) => keep(shopKey, event.target.value)} maxLength={60} />
          <Button look="main" disabled={!text.trim()} onClick={() => print(<Sheet text={text} shop={shop} isPrinted />)}>
            <PrinterIcon size={20} />
            {t("printPoster")}
          </Button>
        </div>
        <div className="mx-auto h-fit w-full max-w-80 shadow-raised">
          <Sheet text={text} shop={shop} />
        </div>
      </div>
      {area}
    </ToolBox>
  );
}

/** Its letters are measured by the width of the sheet, so the picture here and the print look the same. */
function Sheet({ text, shop, isPrinted = false }: { text: string; shop: string; isPrinted?: boolean }) {
  return (
    <div className={`@container bg-white text-ink ${isPrinted ? "mx-auto w-[190mm]" : ""}`}>
      {isPrinted && <style>{"@page { size: A4; margin: 10mm; }"}</style>}
      <div lang="ur" className="flex aspect-[190/270] flex-col items-center justify-between p-[4cqw] text-center">
        <div className="flex w-full flex-1 flex-col items-center justify-center rounded-[4cqw] border-[1.2cqw] border-ink p-[4cqw]">
          <p dir="auto" className={`w-full leading-[2] font-bold text-balance break-words ${text.length > 45 ? "text-[9cqw]" : text.length > 22 ? "text-[12cqw]" : "text-[17cqw]"}`}>
            {text}
          </p>
          {shop.trim() && (
            <p dir="auto" className="mt-[6cqw] text-[6cqw] leading-[2] font-semibold">
              {shop}
            </p>
          )}
        </div>
        <p dir="ltr" className="pt-[2cqw] text-[2.6cqw] leading-normal">
          tarazuapp.com
        </p>
      </div>
    </div>
  );
}
