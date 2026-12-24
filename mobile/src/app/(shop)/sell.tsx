import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import { useTranslations } from "use-intl";
import { openCorrection } from "@/logic/save-bill";
import type { SellData } from "@/logic/use-selling";
import type { SaleDetail } from "@/server/services/sales";
import { changeShelf } from "@/shared/shelf";
import { useOutbox } from "~/lib/outbox";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { SellScreen } from "~/screens/sell/sell-screen";
import { ErrorNote, LoadState, Page, TopBar } from "~/ui/layout";

/** Loads what the sale screen needs. The last list stays on the phone, so it also opens without internet. */
export default function SellRoute() {
  const t = useTranslations("Sale");
  const router = useRouter();
  const { correct } = useLocalSearchParams<{ correct?: string }>();
  const { branch } = useShop();
  const { bills } = useOutbox();
  const { data, error, reload } = useLoad<SellData>("/api/v1/catalog");

  // Bills that wait on this phone have already taken their goods from the shelf.
  const shelf = useMemo(() => {
    const waiting = bills.filter((bill) => bill.branchId === branch.id);
    return data && { ...data, items: waiting.reduce((items, bill) => changeShelf(items, bill.input.lines, "sell"), data.items) };
  }, [data, bills, branch.id]);

  if (!shelf) {
    return (
      <>
        <TopBar title={t("title")} />
        <Page>
          <LoadState data={null} error={error} reload={reload} />
        </Page>
      </>
    );
  }
  if (correct) return <CorrectBill key={correct} saleId={correct} data={shelf} onDone={() => router.replace("/sell")} />;
  return <SellScreen key="new" data={shelf} onSold={reload} />;
}

/** Opens an old bill on the sale screen. */
function CorrectBill({ saleId, data, onDone }: { saleId: string; data: SellData; onDone: () => void }) {
  const t = useTranslations("Sale");
  const { branch } = useShop();
  const { data: old, error } = useLoad<SaleDetail>(`/api/v1/sales/${saleId}`);
  const start = useMemo(() => old && openCorrection(data, old, branch.id), [data, old, branch.id]);

  // It was cancelled meanwhile, so there is nothing to correct.
  const isGone = start && !start.correcting;
  useEffect(() => {
    if (isGone) onDone();
  }, [isGone, onDone]);

  if (!start?.correcting) {
    return (
      <>
        <TopBar title={t("title")} />
        <Page>
          <ErrorNote error={error} />
        </Page>
      </>
    );
  }
  return <SellScreen data={start.data} correcting={start.correcting} onSold={() => {}} onCorrected={onDone} />;
}
