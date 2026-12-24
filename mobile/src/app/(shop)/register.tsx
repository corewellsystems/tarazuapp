import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { uuidv7 } from "uuidv7";
import type { money as moneyTexts } from "@/messages/khata";
import type { getRegister, Shift } from "@/server/services/register";
import { formatMoney } from "@/shared/money";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { CountSheet, Difference } from "~/screens/count-sheet";
import { Button } from "~/ui/button";
import { Figure, Figures } from "~/ui/figure";
import { Badge, Empty, LoadState, Page, Panel, Row, TopBar } from "~/ui/layout";
import { RecordSheet } from "~/ui/record-sheet";
import { Money, T } from "~/ui/text";
import { when } from "~/ui/when";

type Register = Awaited<ReturnType<typeof getRegister>>;

/** The cash drawer: opened in the morning, counted at night. */
export default function RegisterScreen() {
  const t = useTranslations("Register");
  const shop = useShop();
  const { data, error, isLoading, reload } = useLoad<Register>("/api/v1/register");
  const [open, setOpen] = useState<"none" | "open" | "count">("none");
  const close = () => setOpen("none");
  const canWrite = data !== null && !shop.isReadOnly;

  return (
    <>
      <TopBar title={`${t("title")} · ${t("counter")} ${shop.counter.code}`} />
      <Page
        onRefresh={reload}
        isLoading={isLoading}
        footer={canWrite && <Button look="main" big label={t(data.current ? "close" : "open")} onPress={() => setOpen(data.current ? "count" : "open")} />}
      >
        <LoadState data={data} error={error} reload={reload} />
        {data?.current && <OpenDrawer shift={data.current} seesExpected={data.seesExpected} />}
        {data && !data.current && <T size={18}>{t("text")}</T>}
        {data?.seesExpected && (
          <Panel title={t("past")}>
            {data.past.length === 0 ? <Empty text={t("noPast")} /> : data.past.map((shift, index) => <PastDrawer key={shift.id} shift={shift} isFirst={index === 0} />)}
          </Panel>
        )}
      </Page>
      <RecordSheet
        open={open === "open"}
        title={t("open")}
        saveLabel={t("open")}
        path="/api/v1/register"
        toBody={(values) => ({ ...values, id: uuidv7() })}
        fields={[{ name: "openingCash", label: t("openingCash"), kind: "money" }]}
        onClose={close}
        onSaved={reload}
      />
      {data?.current && <CountSheet shift={data.current} seesExpected={data.seesExpected} open={open === "count"} onClose={close} onSaved={reload} />}
    </>
  );
}

function OpenDrawer({ shift, seesExpected }: { shift: Shift; seesExpected: boolean }) {
  const t = useTranslations("Register");
  const tMoney = useTranslations("Money");
  return (
    <>
      <View style={styles.opened}>
        <Badge tone="good">{`${t("opened")}: ${when(shift.openedAt, true)}`}</Badge>
        {shift.openedBy && <T tone="soft">{t("by", { name: shift.openedBy })}</T>}
      </View>
      <Figures>
        <Figure label={t("bills")} text={String(shift.billCount)} />
        <Figure label={t("sold")} paisa={shift.billTotal} />
        {seesExpected && <Figure label={t("shouldBe")} paisa={shift.expectedCash} />}
      </Figures>
      {seesExpected && (
        <Panel>
          <Row isFirst title={t("openingCash")} end={<Money paisa={shift.openingCash} />} />
          {shift.parts.map((part) => (
            <Row
              key={`${part.kind}-${part.method}`}
              title={`${tMoney(`kind_${part.kind}` as keyof typeof moneyTexts)}, ${part.method}`}
              end={<Money paisa={part.amount} tone={part.amount < 0 ? "owed" : "ink"} />}
            />
          ))}
        </Panel>
      )}
    </>
  );
}

function PastDrawer({ shift, isFirst }: { shift: Shift; isFirst: boolean }) {
  const t = useTranslations("Register");
  const counted = shift.countedCash ?? 0;
  return (
    <Row
      isFirst={isFirst}
      title={when(shift.closedAt!, true)}
      text={`${t("counter")} ${shift.counter} · ${t("sold")} ${formatMoney(shift.billTotal)}`}
      end={
        <View style={styles.end}>
          <Money paisa={counted} weight="semibold" />
          <Difference paisa={counted - shift.expectedCash} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({ opened: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }, end: { alignItems: "flex-end" } });
