"use client";

import { FileXlsIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Quantity } from "@/components/app/quantity";
import { Button } from "@/components/ui/button";
import { Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { saveFile } from "@/lib/mobile-app";
import { useErrorText } from "@/logic/use-error-text";
import { readSheet, type ImportRow, type Problem } from "./read-sheet";

const sample = [
  ["Name", "Name in Urdu", "Category", "Brand", "Unit", "Sale price", "Barcode", "Stock", "Cost"],
  ["Lux Soap 130g", "لکس صابن", "Soap", "Unilever", "piece", 150, "8961014001234", 48, 120],
  ["Basmati Rice", "باسمتی چاول", "Grocery", null, "kg", 320, null, 100, 270],
];

async function saveSample() {
  const { default: writeExcel } = await import("write-excel-file/browser");
  await saveFile("tarazu-items.xlsx", await writeExcel(sample, { columns: sample[0]!.map(() => ({ width: 18 })) }).toBlob());
}

/** Shows what was understood from the sheet before anything is saved. */
export function ImportForm() {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const router = useRouter();
  const toast = useToast();
  const { save, isSaving, error } = useSave<{ added: number; skipped: number }>();
  const [found, setFound] = useState<{ rows: ImportRow[]; problems: Problem[] } | null>(null);
  const [isUnreadable, setUnreadable] = useState(false);

  async function choose(file: File | undefined) {
    if (!file) return;
    const { readSheet: readExcel } = await import("read-excel-file/browser");
    const result = await readExcel(file)
      .then((cells) => readSheet(cells))
      .catch(() => null);
    setFound(result);
    setUnreadable(result === null);
  }

  async function submit() {
    if (!found) return;
    const done = await save("POST", "/api/v1/items/import", { rows: found.rows });
    if (done === null) return;
    toast(t("importDone", { count: done.added }));
    router.replace("/app/items");
  }

  return (
    <div className="max-w-4xl space-y-5">
      <Panel className="flex flex-wrap items-center gap-3 p-5">
        <label className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl cream-box px-5 font-semibold hover:border-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
          <FileXlsIcon size={22} />
          {t("importChoose")}
          <input type="file" accept=".xlsx" className="sr-only" onChange={(event) => choose(event.target.files?.[0])} />
        </label>
        <Button onClick={saveSample}>{t("importSample")}</Button>
      </Panel>

      {isUnreadable && (
        <p role="alert" className="rounded-xl bg-owed-tint px-4 py-3 text-owed">
          {t("importNoHeader")}
        </p>
      )}

      {found && (
        <>
          <p className="text-lg font-semibold">{t("importReady", { good: found.rows.length })}</p>
          {found.problems.length > 0 && (
            <div className="rounded-xl bg-owed-tint px-4 py-3 text-owed">
              <p className="font-medium">{t("importProblems", { bad: found.problems.length })}</p>
              <ul className="mt-1 text-sm">
                {found.problems.slice(0, 10).map((problem) => (
                  <li key={problem.row}>
                    {t("importRow", { row: problem.row })}: {t(problem.reason)}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {found.rows.length > 0 && (
            <>
              <Panel>
                <Table
                  rows={found.rows.slice(0, 15)}
                  rowKey={(row) => `${row.name}-${row.barcode}`}
                  columns={[
                    { title: t("item"), cell: (row) => row.name },
                    { title: t("category"), cell: (row) => row.category, wideOnly: true },
                    { title: t("barcode"), cell: (row) => <bdi dir="ltr">{row.barcode}</bdi>, wideOnly: true },
                    { title: t("stock"), number: true, cell: (row) => <Quantity value={row.quantity} unit={row.unit} /> },
                    { title: t("salePrice"), number: true, cell: (row) => <Money paisa={row.salePrice} /> },
                  ]}
                />
                {found.rows.length > 15 && <p className="border-t border-line px-5 py-3 text-soft">+ {found.rows.length - 15}</p>}
              </Panel>
              {error && (
                <p role="alert" className="rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
                  {errorText(error)}
                </p>
              )}
              <Button look="main" disabled={isSaving} onClick={submit}>
                {isSaving ? tCommon("saving") : t("importSave")}
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}
