import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { moneyForms } from "@/logic/money-forms";
import type { listCash, MethodRow } from "@/server/services/payments";
import { today } from "@/shared/dates";
import { inAndOut } from "@/shared/money";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { Button } from "~/ui/button";
import { ConfirmSheet } from "~/ui/confirm-sheet";
import { DayRange, type Days } from "~/ui/day-range";
import { Figure, Figures } from "~/ui/figure";
import { Empty, LoadState, Page, Panel, Row, TopBar } from "~/ui/layout";
import { RecordSheet } from "~/ui/record-sheet";
import { Money, T } from "~/ui/text";
import { when } from "~/ui/when";

type Entry = Awaited<ReturnType<typeof listCash>>[number];
type MoneyData = { entries: Entry[]; methods: MethodRow[]; categories: { name: string; kind: "expense" | "income" }[] };

/** Expenses and all other money: what each account holds, and what came in and went out. */
export default function MoneyScreen() {
  const t = useTranslations("Money");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const shop = useShop();
  const [days, setDays] = useState<Days>({ from: today(), to: today() });
  const { data, error, isLoading, reload } = useLoad<MoneyData>(`/api/v1/money?${new URLSearchParams(days)}`);
  const [open, setOpen] = useState<"none" | keyof ReturnType<typeof moneyForms>>("none");
  const [cancelling, setCancelling] = useState<Entry | null>(null);

  const methods = (data?.methods ?? []).filter((method) => method.active);
  const entries = data?.entries ?? [];
  const sums = inAndOut(entries.map((entry) => entry.amount));
  const forms = moneyForms({ say: t, common: tCommon, methods, categories: data?.categories ?? [] });
  const titles = { expense: t("addExpense"), income: t("addIncome"), owner: t("owner"), move: t("move") };
  const canWrite = data !== null && !shop.isReadOnly;

  return (
    <>
      <TopBar title={t("title")} />
      <Page onRefresh={reload} isLoading={isLoading} footer={canWrite && <Button look="main" big label={titles.expense} onPress={() => setOpen("expense")} />}>
        <LoadState data={data} error={error} reload={reload} />
        <Figures>
          {methods.map((method) => (
            <Figure key={method.id} label={method.name} paisa={method.balance} tone={method.balance < 0 ? "owed" : "ink"} />
          ))}
        </Figures>
        {canWrite && (
          <View style={styles.row}>
            {(["income", "owner", "move"] as const).map((kind) => (
              <Button key={kind} small label={titles[kind]} onPress={() => setOpen(kind)} />
            ))}
          </View>
        )}
        <T size={18} weight="semibold">
          {t("cashBook")}
        </T>
        <DayRange value={days} onChange={setDays} />
        {entries.length > 0 && (
          <Figures>
            <Figure label={t("in")} paisa={sums.in} tone="paid" />
            <Figure label={t("out")} paisa={sums.out} tone="owed" />
          </Figures>
        )}
        <Panel>
          {entries.length === 0 ? (
            <Empty text={data ? t("empty") : "…"} />
          ) : (
            entries.map((entry, index) => (
              <Row
                key={entry.id}
                isFirst={index === 0}
                title={[t(`kind_${entry.kind}`), entry.about].filter(Boolean).join(": ")}
                text={
                  <View style={styles.text}>
                    <T size={14} tone="soft">
                      {[when(entry.at, true), entry.method, entry.note].filter(Boolean).join(" · ")}
                    </T>
                    {entry.canCancel && !shop.isReadOnly && <Button small look="quiet" label={tCommon("remove")} onPress={() => setCancelling(entry)} />}
                  </View>
                }
                end={<Money paisa={Math.abs(entry.amount)} weight="semibold" tone={entry.amount < 0 ? "owed" : "paid"} />}
              />
            ))
          )}
        </Panel>
        {canWrite && <Button look="quiet" label={t("methods")} onPress={() => router.push({ pathname: "/page", params: { path: "/app/money" } })} />}
      </Page>

      {canWrite &&
        (["expense", "income", "owner", "move"] as const).map((kind) => (
          <RecordSheet key={kind} open={open === kind} title={titles[kind]} onClose={() => setOpen("none")} onSaved={reload} {...forms[kind]} />
        ))}
      <ConfirmSheet
        open={cancelling !== null}
        title={`${t("cancelEntry")}?`}
        text={t("cancelText")}
        confirmLabel={t("cancelEntry")}
        path={`/api/v1/payments/${cancelling?.id}/cancel`}
        onClose={() => setCancelling(null)}
        onDone={reload}
      />
    </>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: "row", flexWrap: "wrap", gap: 10 }, text: { gap: 2, alignItems: "flex-start" } });
