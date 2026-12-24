import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { SaleRow } from "@/server/services/sales";
import { today } from "@/shared/dates";
import { sumBills } from "@/shared/money";
import { useLoad } from "~/lib/use-load";
import { useSettled } from "~/lib/use-settled";
import { DayRange, type Days } from "~/ui/day-range";
import { Figure, Figures } from "~/ui/figure";
import { Badge, Empty, LoadState, Row, TopBar } from "~/ui/layout";
import { ListPage } from "~/ui/list-page";
import { SearchBox } from "~/ui/search-box";
import { Money, T, ltr } from "~/ui/text";
import { when } from "~/ui/when";

/** The bills of some days, or a search through all of them. */
export default function SalesScreen() {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [days, setDays] = useState<Days>({ from: today(), to: today() });
  const [typed, setTyped] = useState("");
  const search = useSettled(typed);
  const { data, error, isLoading, reload } = useLoad<SaleRow[]>(`/api/v1/sales?${new URLSearchParams({ ...days, search })}`, search !== "");
  const sums = sumBills(data ?? []);

  return (
    <>
      <TopBar title={t("listTitle")} />
      <ListPage
        rows={data ?? []}
        rowKey={(bill) => bill.id}
        onRefresh={reload}
        isLoading={isLoading}
        top={
          <>
            <LoadState data={data} error={error} reload={reload} />
            <SearchBox label={t("findBill")} value={typed} onChangeText={setTyped} />
            {!search && <DayRange value={days} onChange={setDays} />}
            <Figures>
              <Figure label={t("total")} paisa={sums.total} note={t("billsCount", { count: sums.count })} />
              <Figure label={t("udhaar")} paisa={sums.unpaid} tone={sums.unpaid > 0 ? "owed" : "ink"} />
            </Figures>
          </>
        }
        empty={<Empty text={!data ? "…" : search ? tCommon("nothingFound") : t("noBills")} />}
        renderRow={(bill, isFirst) => <BillRow bill={bill} isFirst={isFirst} onPress={() => router.push({ pathname: "/sales/[id]", params: { id: bill.id } })} />}
      />
    </>
  );
}

function BillRow({ bill, isFirst, onPress }: { bill: SaleRow; isFirst: boolean; onPress: () => void }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const unpaid = bill.cancelledAt ? 0 : bill.grandTotal - bill.received;
  return (
    <Row
      isFirst={isFirst}
      title={bill.party ?? t("walkIn")}
      tone={bill.cancelledAt ? "soft" : "ink"}
      onPress={onPress}
      text={
        <View style={styles.text}>
          <T size={14} tone="soft">
            {ltr(bill.number)} · {when(bill.soldAt, true)}
          </T>
          {bill.cancelledAt && <Badge tone="bad">{tCommon("cancelled")}</Badge>}
          {bill.returned > 0 && <Badge tone="warn">{t("returned")}</Badge>}
        </View>
      }
      end={
        <View style={styles.end}>
          <Money paisa={bill.grandTotal} weight="semibold" tone={bill.cancelledAt ? "soft" : "ink"} />
          {unpaid > 0 && (
            <T size={13} tone="owed">
              {t("udhaar")} <Money paisa={unpaid} size={13} tone="owed" />
            </T>
          )}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({ text: { gap: 3 }, end: { alignItems: "flex-end" } });
