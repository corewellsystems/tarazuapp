"use client";

import { useEffect, useSyncExternalStore } from "react";
import { billSender, type SendResult, type WaitingBill } from "@/logic/waiting-bills";
import { callApi } from "./api";
import { forgetBill, keepBill, waitingBills } from "./device-store";

/** The browser's side of the waiting bills. The rules are in logic/waiting-bills.ts. */
const sender = billSender({
  keep: keepBill,
  forget: forgetBill,
  waiting: waitingBills,
  isOnline: () => navigator.onLine,
  post: (path, body, headers) => callApi("POST", path, body, headers),
});

let bills: WaitingBill[] = [];
const listeners = new Set<() => void>();

async function reload(): Promise<void> {
  bills = await waitingBills();
  listeners.forEach((listener) => listener());
}

export async function sendBill(bill: WaitingBill): Promise<SendResult> {
  const result = await sender.send(bill);
  if ("waiting" in result) await reload();
  return result;
}

/** Sends this shop's waiting bills. Only one tab does this at a time. */
export async function sendWaitingBills(businessId: string): Promise<number> {
  let sent = 0;
  await navigator.locks.request("tarazu-send-bills", { ifAvailable: true }, async (lock) => {
    if (lock) sent = await sender.sendWaiting(businessId);
  });
  await reload();
  return sent;
}

/** Removes a bill the server refused, after someone has looked at it. */
export async function dropWaitingBill(id: string): Promise<void> {
  await forgetBill(id);
  await reload();
}

const nothing: WaitingBill[] = [];

export function useWaitingBills(businessId: string): WaitingBill[] {
  useEffect(() => {
    void reload();
  }, []);
  const all = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => bills,
    () => nothing,
  );
  return all.filter((bill) => bill.businessId === businessId);
}
