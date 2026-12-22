"use client";

import { useEffect, useSyncExternalStore } from "react";
import { callApi, type ApiError } from "./api";
import { forgetBill, keepBill, waitingBills, type WaitingBill } from "./device-store";

/**
 * Bills go straight to the server. Without internet they wait on this device
 * and are sent, in order, when it is back. Each bill keeps its ID, so one that
 * was already received is never saved twice.
 */

type SavedBill = { id: string; serial?: number };
export type SendResult = { saved: SavedBill } | { waiting: true } | { error: ApiError };

// A login or plan that ended is not the bill's fault, so the bill keeps waiting.
const tryAgainLater = ["offline", "sign_in", "unexpected", "plan_ended", "suspended", "seat_locked"];

let bills: WaitingBill[] = [];
const listeners = new Set<() => void>();

async function reload(): Promise<void> {
  bills = await waitingBills();
  listeners.forEach((listener) => listener());
}

/** Sent to the branch and counter it was made on, even if this device has moved since. */
const post = (bill: WaitingBill, offlineCode: string | null) =>
  callApi<SavedBill>("POST", "/api/v1/sales", { ...bill.input, offlineCode }, { "x-branch": bill.branchId, "x-counter": bill.counterId });

export async function sendBill(bill: WaitingBill): Promise<SendResult> {
  const result = navigator.onLine ? await post(bill, null) : { error: { code: "offline" } };
  if (result.data) return { saved: result.data };
  if (result.error.code !== "offline") return { error: result.error };
  await keepBill(bill);
  await reload();
  return { waiting: true };
}

/** Sends this shop's waiting bills. Only one tab does this at a time. */
export async function sendWaitingBills(businessId: string): Promise<number> {
  let sent = 0;
  await navigator.locks.request("tarazu-send-bills", { ifAvailable: true }, async (lock) => {
    if (!lock || !navigator.onLine) return;
    for (const bill of await waitingBills()) {
      if (bill.businessId !== businessId) continue;
      const { error } = await post(bill, bill.offlineCode);
      if (!error) {
        await forgetBill(bill.id);
        sent += 1;
      } else if (tryAgainLater.includes(error.code)) break;
      else await keepBill({ ...bill, problem: error.code });
    }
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
