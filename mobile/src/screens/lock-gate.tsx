import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, BackHandler, Modal, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { isLockOn, openLock } from "~/lib/lock";
import { colors } from "~/theme";
import { Button } from "~/ui/button";
import { FingerprintIcon } from "~/ui/icons";
import { Logo } from "~/ui/logo";

/** Taking a picture or answering a call must not lock a shopkeeper out. */
const locksAfter = 60_000;

/** Covers the shop until the phone's owner opens the lock. What was open stays as it was. */
export function LockGate({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Phone");
  const [isLocked, setLocked] = useState(isLockOn);
  const leftAt = useRef<number | null>(null);

  const unlock = useCallback(async () => {
    if (await openLock()) setLocked(false);
  }, []);

  useEffect(() => {
    if (isLocked) void unlock();
  }, [isLocked, unlock]);

  useEffect(() => {
    const watch = AppState.addEventListener("change", (now) => {
      if (now === "background") leftAt.current = Date.now();
      if (now === "active" && leftAt.current) {
        if (isLockOn() && Date.now() - leftAt.current > locksAfter) setLocked(true);
        leftAt.current = null;
      }
    });
    return () => watch.remove();
  }, []);

  return (
    <>
      {children}
      {/* A window of its own, so it also covers a box that was left open. */}
      <Modal visible={isLocked} statusBarTranslucent navigationBarTranslucent onRequestClose={() => BackHandler.exitApp()}>
        <View style={styles.cover}>
          <Logo height={46} />
          <Button look="main" big icon={FingerprintIcon} label={t("unlock")} onPress={unlock} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  cover: { flex: 1, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", gap: 40 },
});
