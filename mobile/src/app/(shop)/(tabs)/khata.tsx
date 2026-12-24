import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useTranslations } from "use-intl";
import { partiesOn, searchKhata } from "@/logic/find-parties";
import type { Side } from "@/logic/khata-forms";
import type { PartyRow } from "@/server/services/parties";
import { startOf } from "@/shared/dates";
import { inAndOut } from "@/shared/money";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { PartyForm } from "~/screens/party-form";
import { Balance } from "~/ui/amounts";
import { IconButton } from "~/ui/button";
import { Chips } from "~/ui/field";
import { Figure, Figures } from "~/ui/figure";
import { UserPlusIcon } from "~/ui/icons";
import { Badge, Empty, LoadState, Row, TopBar } from "~/ui/layout";
import { ListPage } from "~/ui/list-page";
import { SearchBox } from "~/ui/search-box";
import { T, ltr } from "~/ui/text";
import { when } from "~/ui/when";

/** Everyone who owes the shop, and everyone the shop owes. */
export default function KhataScreen() {
  const t = useTranslations("Khata");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const shop = useShop();
  const { data, error, isLoading, reload } = useLoad<PartyRow[]>("/api/v1/parties");
  const [side, setSide] = useState<Side>("customer");
  const [search, setSearch] = useState("");
  const [isAdding, setAdding] = useState(false);

  const canAdd = shop.can("parties.edit") && !shop.isReadOnly;
  const parties = data ?? [];
  const onSide = partiesOn(parties, side);
  const owed = inAndOut(parties.map((party) => party.balance));

  return (
    <>
      <TopBar title={t("title")} hasBack={false} actions={canAdd && <IconButton label={t(side === "customer" ? "addCustomer" : "addSupplier")} icon={UserPlusIcon} onPress={() => setAdding(true)} />} />
      <ListPage
        rows={searchKhata(onSide, search)}
        rowKey={(party) => party.id}
        onRefresh={reload}
        isLoading={isLoading}
        top={
          <>
            <LoadState data={data} error={error} reload={reload} />
            <Figures>
              <Figure label={t("toReceive")} paisa={owed.in} tone="owed" />
              <Figure label={t("toGive")} paisa={owed.out} tone="paid" />
            </Figures>
            <SearchBox label={t("find")} value={search} onChangeText={setSearch} />
            <Chips
              value={side}
              onChange={(next) => setSide(next as Side)}
              options={[
                { value: "customer", label: t("customers") },
                { value: "supplier", label: t("suppliers") },
              ]}
            />
          </>
        }
        empty={
          onSide.length > 0 || !data ? (
            <Empty text={data ? tCommon("nothingFound") : "…"} />
          ) : (
            <Empty text={t(side === "customer" ? "noCustomers" : "noSuppliers")} button={canAdd ? t(side === "customer" ? "addCustomer" : "addSupplier") : undefined} onPress={() => setAdding(true)} />
          )
        }
        renderRow={(party, isFirst) => (
          <Row
            isFirst={isFirst}
            title={party.name}
            text={
              <View style={{ gap: 3 }}>
                {(party.phone || party.area) && (
                  <T size={14} tone="soft">
                    {[party.phone && ltr(party.phone), party.area].filter(Boolean).join(" · ")}
                  </T>
                )}
                {!party.active && <Badge>{tCommon("inactive")}</Badge>}
                {party.overdueOn && <Badge tone="bad">{t("overdue", { date: when(startOf(party.overdueOn)) })}</Badge>}
              </View>
            }
            end={<Balance paisa={party.balance} />}
            onPress={() => router.push({ pathname: "/khata/[id]", params: { id: party.id } })}
          />
        )}
      />
      <PartyForm key={side} open={isAdding} side={side} onClose={() => setAdding(false)} onSaved={reload} />
    </>
  );
}
