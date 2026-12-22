"use client";

import { openDB, type DBSchema } from "idb";
import type { SaleInput } from "@/server/services/sales";

/** A bill waiting on this device for the internet. */
export type WaitingBill = {
  id: string;
  businessId: string;
  branchId: string;
  counterId: string;
  offlineCode: string;
  grandTotal: number;
  input: SaleInput;
  /** Set when the server refused it, so a person can look at it. */
  problem?: string;
};

interface Schema extends DBSchema {
  bills: { key: string; value: WaitingBill };
  /** The last item list, customers and payment methods, for selling without internet. */
  snapshots: { key: string; value: unknown };
}

function open() {
  return openDB<Schema>("tarazu", 1, {
    upgrade(db) {
      db.createObjectStore("bills", { keyPath: "id" });
      db.createObjectStore("snapshots");
    },
  });
}

export async function keepBill(bill: WaitingBill): Promise<void> {
  await (await open()).put("bills", bill);
}

export async function forgetBill(id: string): Promise<void> {
  await (await open()).delete("bills", id);
}

/** Oldest first, because IDs are made in order of time. */
export async function waitingBills(): Promise<WaitingBill[]> {
  return (await open()).getAll("bills");
}

export async function keepSnapshot(key: string, value: unknown): Promise<void> {
  await (await open()).put("snapshots", value, key);
}

export async function readSnapshot<T>(key: string): Promise<T | undefined> {
  return (await (await open()).get("snapshots", key)) as T | undefined;
}
