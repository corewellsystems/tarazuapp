import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";
import { useTranslations } from "use-intl";
import { billSender, type SendResult, type WaitingBill } from "@/logic/waiting-bills";
import { useToast } from "~/ui/toast";
import { forgetBill, keepBill, waitingBills } from "./device";
import { isOnline, watchOnline } from "./online";
import { callApi } from "./server";
import { useShop } from "./session";

/** A customer is standing there, so a bill waits on the phone after this long without an answer. */
const patience = 8_000;
const tryEvery = 30_000;

/** The phone's side of the waiting bills. The rules are in logic/waiting-bills.ts. */
const sender = billSender({
  keep: keepBill,
  forget: forgetBill,
  waiting: waitingBills,
  isOnline,
  post: (path, body, headers) => callApi("POST", path, body, headers, patience),
});

let isSending = false;

/** Sends one shop's waiting bills. Also used by the background work. */
export async function sendWaiting(businessId: string): Promise<number> {
  if (isSending) return 0;
  isSending = true;
  return sender.sendWaiting(businessId).finally(() => (isSending = false));
}

type Outbox = {
  bills: WaitingBill[];
  send: (bill: WaitingBill) => Promise<SendResult>;
  sendNow: () => Promise<void>;
  /** Only for a bill the server refused, after someone looked at it. */
  drop: (id: string) => Promise<void>;
};
const OutboxContext = createContext<Outbox | null>(null);

export function OutboxProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Offline");
  const toast = useToast();
  const { id: businessId } = useShop().business;
  const [bills, setBills] = useState<WaitingBill[]>([]);

  const read = useCallback(async () => setBills((await waitingBills()).filter((bill) => bill.businessId === businessId)), [businessId]);
  const sendNow = useCallback(async () => {
    const sent = await sendWaiting(businessId);
    if (sent > 0) toast(t("sent", { count: sent }));
    await read();
  }, [businessId, read, t, toast]);

  useEffect(() => {
    void read().then(sendNow);
    const timer = setInterval(async () => {
      if ((await waitingBills()).length > 0) await sendNow();
    }, tryEvery);
    const stopWatching = watchOnline(() => void sendNow());
    const appState = AppState.addEventListener("change", (now) => now === "active" && void sendNow());
    return () => {
      clearInterval(timer);
      stopWatching();
      appState.remove();
    };
  }, [read, sendNow]);

  const outbox = useMemo<Outbox>(
    () => ({
      bills,
      sendNow,
      async send(bill) {
        const result = await sender.send(bill);
        if ("waiting" in result) await read();
        return result;
      },
      async drop(id) {
        await forgetBill(id);
        await read();
      },
    }),
    [bills, read, sendNow],
  );
  return <OutboxContext value={outbox}>{children}</OutboxContext>;
}

export const useOutbox = () => useContext(OutboxContext)!;
