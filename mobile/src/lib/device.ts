import { getRandomBytes } from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { openDatabaseSync } from "expo-sqlite";
import type { WaitingBill } from "@/logic/waiting-bills";

/**
 * What this phone keeps for a time without internet: unsent bills, and the last
 * answers of the server. The file is encrypted. Its key is in the phone's safe
 * storage, so the file alone is worth nothing.
 */

function databaseKey(): string {
  const saved = SecureStore.getItem("database-key");
  if (saved) return saved;
  const key = Array.from(getRandomBytes(32), (byte) => byte.toString(16).padStart(2, "0")).join("");
  SecureStore.setItem("database-key", key);
  return key;
}

const db = openDatabaseSync("shop.db");
db.execSync(`
  PRAGMA key = "x'${databaseKey()}'";
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS answers (name TEXT PRIMARY KEY, json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS bills (id TEXT PRIMARY KEY, json TEXT NOT NULL);
`);

/** The oldest ones go when there are more than this. */
const mostAnswers = 200;

export function keepAnswer(name: string, answer: unknown): void {
  db.runSync("INSERT OR REPLACE INTO answers (name, json) VALUES (?, ?)", name, JSON.stringify(answer));
  db.runSync("DELETE FROM answers WHERE rowid NOT IN (SELECT rowid FROM answers ORDER BY rowid DESC LIMIT ?)", mostAnswers);
}

export function keptAnswer<T>(name: string): T | null {
  const row = db.getFirstSync<{ json: string }>("SELECT json FROM answers WHERE name = ?", name);
  return row ? (JSON.parse(row.json) as T) : null;
}

export const forgetAnswers = () => db.runSync("DELETE FROM answers");

export async function keepBill(bill: WaitingBill): Promise<void> {
  await db.runAsync("INSERT OR REPLACE INTO bills (id, json) VALUES (?, ?)", bill.id, JSON.stringify(bill));
}

export async function forgetBill(id: string): Promise<void> {
  await db.runAsync("DELETE FROM bills WHERE id = ?", id);
}

/** Oldest first. The IDs begin with the time they were made. */
export async function waitingBills(): Promise<WaitingBill[]> {
  const rows = await db.getAllAsync<{ json: string }>("SELECT json FROM bills ORDER BY id");
  return rows.map((row) => JSON.parse(row.json) as WaitingBill);
}
