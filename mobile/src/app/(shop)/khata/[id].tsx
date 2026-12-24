import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { reminderMessage } from "@/components/receipt/share";
import { khataPaymentForm, likelyDirections } from "@/logic/khata-forms";
import type { getParty, LedgerRow } from "@/server/services/parties";
import type { Method } from "@/logic/save-bill";
import { callPhone, openWhatsapp } from "~/lib/app-info";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { PartyForm } from "~/screens/party-form";
import { Balance } from "~/ui/amounts";
import { Button, IconButton } from "~/ui/button";
import { PencilSimpleIcon, PhoneIcon, WhatsappLogoIcon } from "~/ui/icons";
import { Empty, LoadState, Page, Panel, Row, TopBar } from "~/ui/layout";
import { RecordSheet } from "~/ui/record-sheet";
import { Money, T, ltr } from "~/ui/text";
import { when } from "~/ui/when";

type Party = Awaited<ReturnType<typeof getParty>>;

/** One khata: what is owed, taking or giving money, and every entry behind it. */
export default function PartyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = useTranslations("Khata");
  const tCommon = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const shop = useShop();
  const { data: party, error, isLoading, reload } = useLoad<Party>(`/api/v1/parties/${id}`);
  const { data: methods } = useLoad<Method[]>("/api/v1/methods");
  const [open, setOpen] = useState<"none" | "edit" | "in" | "out">("none");

  if (!party) {
    return (
      <>
        <TopBar title={t("title")} />
        <Page>
          <LoadState data={party} error={error} reload={reload} />
        </Page>
      </>
    );
  }

  const canPay = shop.can("khata.settle") && !shop.isReadOnly && methods;
  const directions = likelyDirections(party);
  const close = () => setOpen("none");

  return (
    <>
      <TopBar title={party.name} actions={shop.can("parties.edit") && !shop.isReadOnly && <IconButton label={tCommon("edit")} icon={PencilSimpleIcon} onPress={() => setOpen("edit")} />} />
      <Page
        onRefresh={reload}
        isLoading={isLoading}
        footer={
          canPay && (
            <View style={styles.row}>
              {directions.map((direction, index) => (
                <Button key={direction} style={styles.half} look={index === 0 ? "main" : "second"} label={t(direction === "in" ? "receive" : "give")} onPress={() => setOpen(direction)} />
              ))}
            </View>
          )
        }
      >
        <LoadState data={party} error={error} reload={reload} />
        <Panel style={styles.balance}>
          <View style={styles.between}>
            <T size={18}>{t("balance")}</T>
            <Balance paisa={party.balance} large />
          </View>
          {(party.area || party.address) && <T tone="soft">{[party.area, party.address].filter(Boolean).join(" · ")}</T>}
          <View style={styles.row}>
            {party.phone && <Button small style={styles.half} icon={PhoneIcon} label={tPhone("call")} onPress={() => callPhone(party.phone!)} />}
            {party.balance > 0 && <Button small style={styles.half} icon={WhatsappLogoIcon} label={t("remind")} onPress={() => openWhatsapp(party.phone, reminderMessage(shop.business, party))} />}
          </View>
        </Panel>

        <Panel>
          {party.ledger.length === 0 ? (
            <Empty text={t("empty")} />
          ) : (
            // The newest entry first, so nobody has to scroll to today.
            [...party.ledger].reverse().map((row, index) => <LedgerLine key={row.documentId} row={row} isFirst={index === 0} />)
          )}
        </Panel>
      </Page>

      <PartyForm saved={party} open={open === "edit"} onClose={close} onSaved={reload} />
      {canPay &&
        directions.map((direction) => (
          <RecordSheet
            key={direction}
            open={open === direction}
            title={t(direction === "in" ? "receiveFrom" : "giveTo", { name: party.name })}
            onClose={close}
            onSaved={reload}
            {...khataPaymentForm({ say: t, common: tCommon, party, direction, methods })}
          />
        ))}
    </>
  );
}

function LedgerLine({ row, isFirst }: { row: LedgerRow; isFirst: boolean }) {
  const t = useTranslations("Khata");
  const router = useRouter();
  const amount = row.debit || row.credit;
  const isMore = row.debit > 0;
  const open = () => {
    if (row.kind === "sale") router.push({ pathname: "/sales/[id]", params: { id: row.documentId } });
    else router.push({ pathname: "/page", params: { path: `/app/purchases/${row.documentId}` } });
  };
  return (
    <Row
      isFirst={isFirst}
      title={[t(`kind_${row.kind}`), row.number && ltr(row.number)].filter(Boolean).join(" ")}
      text={[when(row.at), row.note].filter(Boolean).join(" · ")}
      onPress={row.kind === "sale" || row.kind === "purchase" ? open : undefined}
      end={
        <View style={styles.end}>
          <T weight="semibold" tone={isMore ? "owed" : "paid"}>
            {t(isMore ? "debit" : "credit")} <Money paisa={amount} weight="semibold" tone={isMore ? "owed" : "paid"} />
          </T>
          <T size={13} tone="soft">
            {t("balance")} <Money paisa={row.balance} size={13} tone="soft" />
          </T>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10 },
  half: { flex: 1 },
  balance: { padding: 16, gap: 12 },
  between: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  end: { alignItems: "flex-end" },
});
