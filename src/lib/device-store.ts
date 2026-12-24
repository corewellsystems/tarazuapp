"use client";

import { openDB, type DBSchema } from "idb";
import type { WaitingBill } from "@/logic/waiting-bills";

interface Schema extends DBSchema {
  bills: { key: string; value: WaitingBill };
}

function open() {
  return openDB<Schema>("tarazu", 1, {
    upgrade(db) {
      db.createObjectStore("bills", { keyPath: "id" });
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
