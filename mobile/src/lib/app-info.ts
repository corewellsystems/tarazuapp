import { useEffect, useState } from "react";
import { Linking } from "react-native";
import { whatsappLink } from "@/lib/whatsapp";
import { isOlder } from "@/shared/mobile-app";
import { keepAnswer, keptAnswer } from "./device";
import { appVersion, askHealth } from "./server";

/** What the site says about this app: whether it is too old, and where to ask for help. */
type Info = { isTooOld: boolean; helpWhatsapp: string | null };

function firstInfo(): Info {
  const kept = keptAnswer<Info>("app-info");
  return { isTooOld: false, helpWhatsapp: kept?.helpWhatsapp ?? null };
}

export function useAppInfo(): Info {
  const [info, setInfo] = useState(firstInfo);
  useEffect(() => {
    void askHealth().then((health) => {
      if (!health) return;
      const next = { isTooOld: isOlder(appVersion, health.oldestApp), helpWhatsapp: health.helpWhatsapp };
      keepAnswer("app-info", next);
      setInfo(next);
    });
  }, []);
  return info;
}

/** Opens a chat with the message ready. The person still presses send. */
export const openWhatsapp = (phone: string | null | undefined, text = "") => Linking.openURL(whatsappLink(phone, text)).catch(() => null);
export const callPhone = (phone: string) => Linking.openURL(`tel:${phone}`).catch(() => null);
