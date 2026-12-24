"use client";

import { MicrosoftExcelLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { saveFile } from "@/lib/mobile-app";
import type { ColumnKind } from "@/server/services/reports";

type ExportButtonProps = {
  fileName: string;
  columns: { title: string; kind: ColumnKind }[];
  rows: (string | number | null)[][];
};

/** Saves what is on the page as an Excel file, with real numbers that can be added up. */
export function ExportButton({ fileName, columns, rows }: ExportButtonProps) {
  const t = useTranslations("Common");
  const [isBusy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const { default: writeExcel } = await import("write-excel-file/browser");
    const header = columns.map((column) => ({ value: column.title, fontWeight: "bold" as const }));
    const body = rows.map((row) =>
      row.map((value, index) => {
        if (value === null || typeof value === "string") return value;
        const kind = columns[index]!.kind;
        // Saved as whole paisa and thousandths. Excel gets rupees and normal quantities.
        if (kind === "money") return { value: value / 100, format: "#,##0.00" };
        if (kind === "quantity") return { value: value / 1000, format: "#,##0.###" };
        if (kind === "percent") return { value: value / 10_000, format: "0.0%" };
        return value;
      }),
    );
    const file = await writeExcel([header, ...body], { columns: columns.map((column) => ({ width: column.kind === "text" ? 28 : 16 })) }).toBlob();
    await saveFile(`${fileName}.xlsx`, file);
    setBusy(false);
  }

  return (
    <Button onClick={save} disabled={isBusy || rows.length === 0}>
      <MicrosoftExcelLogoIcon size={20} />
      {t("export")}
    </Button>
  );
}
