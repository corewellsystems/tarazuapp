"use client";

import { MicrosoftExcelLogoIcon, PrinterIcon } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { saveFile } from "@/lib/mobile-app";
import { storeItems } from "@/messages/store-items";
import { ToolBox } from "./box";

/** The same columns as the sample sheet of the app, so the finished list can be brought straight into Tarazu. */
async function saveExcel() {
  const { default: writeExcel } = await import("write-excel-file/browser");
  const header = ["Name", "Name in Urdu", "Category", "Brand", "Unit", "Sale price", "Barcode", "Stock", "Cost"].map((value) => ({ value, fontWeight: "bold" as const }));
  const rows = storeItems.flatMap(({ name: [category], items }) => items.map(([english, urdu, unit]) => [english, urdu, category, null, unit, null, null, null, null]));
  await saveFile("karyana-store-items-list.xlsx", await writeExcel([header, ...rows], { columns: header.map((_, index) => ({ width: index < 3 ? 28 : 12 })) }).toBlob());
}

/** What a kiryana store sells, by shelf. It can be searched, printed, and saved for Excel. */
export default function StoreItems() {
  const t = useTranslations("Tools");
  const side = useLocale() === "ur" ? 1 : 0;
  const { print, area } = usePrint();
  const [wanted, setWanted] = useState("");
  const [isWhole, setWhole] = useState(false);

  const word = wanted.trim().toLowerCase();
  const groups = storeItems
    .map((group) => ({ ...group, items: group.items.filter(([english, urdu]) => !word || english.toLowerCase().includes(word) || urdu.includes(word)) }))
    .filter((group) => group.items.length > 0);

  /** One shelf is open at first, because the whole list is very long on a phone. */
  const list = (isOpen: boolean) => (
    <div className="space-y-3 print:space-y-8">
      {groups.map((group, index) => (
        <details key={`${group.name[0]} ${isOpen}`} open={isOpen || index === 0} className="group break-inside-avoid-page">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 border-b-2 border-ink text-xl font-semibold">
            <h2>
              {group.name[side]} <span className="text-base font-normal text-soft">({group.items.length})</span>
            </h2>
            <span aria-hidden className="text-2xl font-normal transition-transform group-open:rotate-45 print:hidden">
              +
            </span>
          </summary>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 print:text-sm">
            {group.items.map(([english, urdu]) => (
              <li key={english} className="flex items-baseline justify-between gap-3 border-b border-line py-2">
                <span lang="en" dir="ltr">
                  {english}
                </span>
                <span lang="ur" dir="rtl" className="leading-8">
                  {urdu}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );

  return (
    <ToolBox>
      <div className="mb-8 flex flex-wrap items-end gap-3">
        <Field type="search" label={t("findItem")} value={wanted} onChange={(event) => setWanted(event.target.value)} className="min-w-52 flex-1" />
        <Button look="main" onClick={saveExcel}>
          <MicrosoftExcelLogoIcon size={20} />
          {t("saveExcel")}
        </Button>
        <Button onClick={() => print(<div className="p-6">{list(true)}</div>)}>
          <PrinterIcon size={20} />
          {t("printItems")}
        </Button>
        {!isWhole && <Button onClick={() => setWhole(true)}>{t("openAll")}</Button>}
      </div>
      {groups.length ? list(isWhole || word !== "") : <p className="text-soft">{t("nothingFound")}</p>}
      {area}
    </ToolBox>
  );
}
