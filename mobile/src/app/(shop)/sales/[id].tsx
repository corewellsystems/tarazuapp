import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { receiptFromSale } from "@/components/receipt/receipt-data";
import { billState } from "@/logic/use-return";
import type { SaleDetail } from "@/server/services/sales";
import { usePrinter } from "~/lib/printer";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { ReturnSheet } from "~/screens/return-sheet";
import { Button } from "~/ui/button";
import { ConfirmSheet } from "~/ui/confirm-sheet";
import { Badge, ErrorNote, LoadState, Notice, Page, Panel, Row, TopBar } from "~/ui/layout";
import { ReceiptButtons } from "~/ui/receipt-buttons";
import { ReceiptView } from "~/ui/receipt-view";
import { Money, T, ltr } from "~/ui/text";
import { when } from "~/ui/when";

/** One saved bill: its receipt, and what can still be done with it. */
export default function SaleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTranslations("Sale");
  const router = useRouter();
  const shop = useShop();
  const printer = usePrinter();
  const { data: sale, error, isLoading, reload } = useLoad<SaleDetail>(`/api/v1/sales/${id}`);
  const receipt = useMemo(() => sale && receiptFromSale(sale), [sale]);
  const [open, setOpen] = useState<"none" | "return" | "cancel">("none");

  if (!sale || !receipt) {
    return (
      <>
        <TopBar title={t("number")} />
        <Page>
          <LoadState data={sale} error={error} reload={reload} />
        </Page>
      </>
    );
  }

  const { canReturn, canCancel } = billState(sale, shop.isReadOnly);
  const mayCancel = canCancel && shop.can("sales.cancel");
  const close = () => setOpen("none");

  return (
    <>
      <TopBar title={`${t("number")} ${ltr(sale.number)}`} />
      <Page
        onRefresh={reload}
        isLoading={isLoading}
        footer={
          <>
            <ErrorNote error={printer.error} />
            <ReceiptButtons receipt={receipt} isPrinting={printer.isPrinting} onPrint={printer.print} />
          </>
        }
      >
        <LoadState data={sale} error={error} reload={reload} />
        {sale.cancelledAt && (
          <Notice tone="bad">
            {t("wasCancelled")}
            {sale.cancelReason && `: ${sale.cancelReason}`}
          </Notice>
        )}
        {sale.replacedById && <Button label={t("seeCorrected")} onPress={() => router.push({ pathname: "/sales/[id]", params: { id: sale.replacedById! } })} />}
        <ReceiptView receipt={receipt} />
        {sale.returns.length > 0 && <Returns returns={sale.returns} onChanged={reload} />}
        {canReturn && shop.can("sales.return") && <Button label={t("takeReturn")} onPress={() => setOpen("return")} />}
        {mayCancel && (
          <View style={styles.row}>
            <Button style={styles.half} label={t("correct")} onPress={() => router.push({ pathname: "/sell", params: { correct: sale.id } })} />
            <Button style={styles.half} look="danger" label={t("cancelBill")} onPress={() => setOpen("cancel")} />
          </View>
        )}
      </Page>
      <ReturnSheet sale={sale} open={open === "return"} onClose={close} onSaved={reload} />
      <ConfirmSheet
        open={open === "cancel"}
        title={t("cancelTitle", { number: sale.number })}
        text={t("cancelText")}
        confirmLabel={t("cancelBill")}
        path={`/api/v1/sales/${sale.id}/cancel`}
        onClose={close}
        onDone={reload}
      />
    </>
  );
}

function Returns({ returns, onChanged }: { returns: SaleDetail["returns"]; onChanged: () => void }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const shop = useShop();
  const [cancelling, setCancelling] = useState<string | null>(null);
  const mayCancel = shop.can("sales.cancel") && !shop.isReadOnly;
  return (
    <Panel title={t("returns")}>
      {returns.map((one, index) => (
        <Row
          key={one.id}
          isFirst={index === 0}
          title={when(one.at, true)}
          text={
            <View style={styles.text}>
              {one.reason && (
                <T size={14} tone="soft">
                  {one.reason}
                </T>
              )}
              {one.cancelledAt && <Badge tone="bad">{tCommon("cancelled")}</Badge>}
              {!one.cancelledAt && mayCancel && <Button small look="quiet" label={t("cancelReturn")} onPress={() => setCancelling(one.id)} />}
            </View>
          }
          end={<Money paisa={one.total} weight="semibold" tone={one.cancelledAt ? "soft" : "ink"} />}
        />
      ))}
      <ConfirmSheet
        open={cancelling !== null}
        title={t("cancelReturn")}
        text={t("cancelReturnText")}
        confirmLabel={t("cancelReturn")}
        path={`/api/v1/returns/${cancelling}/cancel`}
        onClose={() => setCancelling(null)}
        onDone={onChanged}
      />
    </Panel>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", gap: 10 }, half: { flex: 1 }, text: { gap: 4, alignItems: "flex-start" } });
