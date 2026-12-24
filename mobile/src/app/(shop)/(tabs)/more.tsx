import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useTranslations } from "use-intl";
import { menuFor } from "@/components/app/nav";
import { openWhatsapp, useAppInfo } from "~/lib/app-info";
import { useNewOrders } from "~/lib/new-orders";
import { openLink } from "~/lib/open-link";
import { useSession, useShop } from "~/lib/session";
import { colors } from "~/theme";
import { CountBadge } from "~/ui/button";
import { SelectField } from "~/ui/field";
import { DeviceMobileIcon, LockSimpleIcon, MapPinIcon, PrinterIcon, WhatsappLogoIcon } from "~/ui/icons";
import { Page, Panel, Row, TopBar } from "~/ui/layout";
import { PoweredBy } from "~/ui/logo";
import { Sheet } from "~/ui/sheet";
import { SignOut } from "~/screens/sign-out";

/** The whole menu. What has no screen of its own here opens as a page of the website. */
export default function MoreScreen() {
  const t = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const router = useRouter();
  const shop = useShop();
  const { count } = useNewOrders();
  const { helpWhatsapp } = useAppInfo();
  const [isChoosing, setChoosing] = useState(false);

  // The first group is only "Home", and the AI chat is not in the app.
  const menu = menuFor(shop.permissions, shop.plan)
    .slice(1)
    .map((group) => ({ ...group, links: group.links.filter((link) => link.text !== "ask") }));

  return (
    <>
      <TopBar title={t("more")} hasBack={false} />
      <Page>
        <Panel>
          <Row isFirst icon={MapPinIcon} title={shop.branch.name} text={`${tPhone("counter")} ${shop.counter.code}`} opens onPress={() => setChoosing(true)} />
        </Panel>
        {menu.map((group, index) => (
          <Panel key={group.title ?? index} title={group.title && t(group.title)}>
            {group.links.map((link, at) => (
              <Row
                key={link.href}
                isFirst={at === 0}
                icon={link.icon}
                title={t(link.text)}
                tone={link.isLocked ? "soft" : "ink"}
                end={link.isLocked ? <LockSimpleIcon size={18} color={colors.soft} /> : link.text === "store" && count > 0 && <CountBadge count={count} />}
                opens
                onPress={() => openLink(link.isLocked ? `/app/locked/${link.feature}` : link.href)}
              />
            ))}
          </Panel>
        ))}
        <Panel title={tPhone("thisPhone")}>
          <Row isFirst icon={PrinterIcon} title={tPhone("printer")} opens onPress={() => router.push("/printer")} />
          <Row icon={DeviceMobileIcon} title={tPhone("phoneSettings")} text={tPhone("phoneSettingsHint")} opens onPress={() => router.push("/phone")} />
          {helpWhatsapp && <Row icon={WhatsappLogoIcon} title={tCommon("help")} opens onPress={() => openWhatsapp(helpWhatsapp)} />}
        </Panel>
        <View>
          <SignOut />
          <PoweredBy />
        </View>
      </Page>
      <PlaceSheet open={isChoosing} onClose={() => setChoosing(false)} />
    </>
  );
}

/** Which branch and counter this phone sells for. */
function PlaceSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const tCommon = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const tSettings = useTranslations("Settings");
  const { choosePlace } = useSession();
  const shop = useShop();
  return (
    <Sheet open={open} onClose={onClose} title={tSettings("thisDevice")}>
      <SelectField
        label={tCommon("branch")}
        value={shop.branch.id}
        options={shop.branches.map(({ id, name }) => ({ value: id, label: name }))}
        onChange={(branchId) => choosePlace({ branchId, counterId: undefined })}
      />
      <SelectField label={tPhone("counter")} hint={tSettings("thisDeviceHint")} value={shop.counter.id} options={shop.counters.map(({ id, code }) => ({ value: id, label: code }))} onChange={(counterId) => choosePlace({ counterId })} />
    </Sheet>
  );
}
