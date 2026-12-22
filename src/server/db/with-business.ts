import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { db } from "./client";

export type BusinessDb = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * The only way to read or write a shop's data.
 *
 * The business is set inside the transaction (the `true` below) and disappears
 * when it ends. Neon shares connections between requests, so setting it on the
 * connection could show one shop's data to another.
 */
export function withBusiness<T>(businessId: string, work: (tx: BusinessDb) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.business_id', ${businessId}, true)`);
    return work(tx);
  });
}

/** Runs a hand-written query and gives its rows. */
export async function rowsOf<T>(tx: BusinessDb, query: SQL): Promise<T[]> {
  return (await tx.execute(query)).rows as T[];
}

/**
 * The next bill, purchase or other document number. Two people saving at the
 * same moment wait for each other, so no number is used twice or skipped.
 */
export async function nextSerial(tx: BusinessDb, table: string, where: SQL = sql`true`): Promise<number> {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${table} || current_business_id()::text))`);
  const [row] = await rowsOf<{ next: number }>(
    tx,
    sql`select coalesce(max(serial), 0) + 1 as next from ${sql.identifier(table)} where ${where}`,
  );
  return row!.next;
}
