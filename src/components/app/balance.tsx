import { useTranslations } from "next-intl";
import { Money } from "@/components/ui/money";

/** A khata balance with words, so nobody has to remember what minus means. */
export function Balance({ paisa, large = false }: { paisa: number; large?: boolean }) {
  const t = useTranslations("Khata");
  if (paisa === 0) return <span className="text-sm text-soft">{t("settled")}</span>;
  const theyOwe = paisa > 0;
  return (
    <span className={`text-end ${theyOwe ? "text-owed" : "text-paid"}`}>
      <Money paisa={Math.abs(paisa)} className={`block font-semibold ${large ? "text-2xl" : ""}`} />
      <span className="block text-sm">{theyOwe ? t("theyOwe") : t("youOwe")}</span>
    </span>
  );
}
