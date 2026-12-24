import { useState } from "react";
import { Linking, StyleSheet } from "react-native";
import { useTranslations } from "use-intl";
import { locales } from "@/i18n/locales";
import { changeLanguage, locale } from "~/lib/language";
import { isLockOn, setLock } from "~/lib/lock";
import { setNotices, wantsNotices } from "~/lib/notices";
import { appVersion } from "~/lib/server";
import { useShop } from "~/lib/session";
import { colors } from "~/theme";
import { Button } from "~/ui/button";
import { ToggleField } from "~/ui/field";
import { CheckIcon } from "~/ui/icons";
import { Notice, Page, Panel, Row, TopBar } from "~/ui/layout";
import { PoweredBy } from "~/ui/logo";
import { T, ltr } from "~/ui/text";

const names = { en: "English", ur: "اردو" };

/** What belongs to this phone and not to the shop: its language, its lock and its notices. */
export default function PhoneScreen() {
  const t = useTranslations("Phone");
  const tCommon = useTranslations("Common");
  const shop = useShop();
  const [hasLock, setHasLock] = useState(isLockOn);
  const [hasNotices, setHasNotices] = useState(wantsNotices);
  const [note, setNote] = useState<"lockMissing" | "noticesOff" | null>(null);

  async function changeLock(on: boolean) {
    const result = await setLock(on);
    setNote(result === "missing" ? "lockMissing" : null);
    if (result === "done") setHasLock(on);
  }

  async function changeNotices(on: boolean) {
    const isDone = await setNotices(on);
    setNote(isDone ? null : "noticesOff");
    if (isDone) setHasNotices(on);
  }

  return (
    <>
      <TopBar title={t("phoneSettings")} />
      <Page>
        <Panel title={tCommon("language")}>
          {locales.map((one, index) => (
            <Row key={one} isFirst={index === 0} title={names[one]} end={one === locale && <CheckIcon size={22} weight="bold" color={colors.paid} />} onPress={() => one !== locale && changeLanguage(one)} />
          ))}
        </Panel>
        <Panel style={styles.box}>
          <ToggleField label={t("lock")} hint={t("lockHint")} value={hasLock} onChange={changeLock} />
          {shop.can("store.manage") && shop.has("store") && <ToggleField label={t("notices")} hint={t("noticesHint")} value={hasNotices} onChange={changeNotices} />}
        </Panel>
        {note && <Notice tone="bad">{t(note)}</Notice>}
        {note === "noticesOff" && <Button label={t("openSettings")} onPress={() => Linking.openSettings()} />}
        <T center size={14} tone="soft">
          {t("version", { version: ltr(appVersion) })}
        </T>
        <PoweredBy />
      </Page>
    </>
  );
}

const styles = StyleSheet.create({ box: { padding: 16, gap: 16 } });
