import "server-only";
import { sql } from "drizzle-orm";
import { daysToReopen } from "@/shared/close-shop";
import { deletePictures } from "../files";
import { platformDb } from "./context";

/** Shops whose 30 days are over. A few at a time, so one run never takes too long. */
export async function shopsToDelete(): Promise<string[]> {
  const { rows } = await platformDb().execute(sql`
    select id from businesses where closed_at < now() - make_interval(days => ${daysToReopen}) and not is_demo order by closed_at limit 5`);
  return rows.map((row) => row.id as string);
}

/**
 * Deletes one closed shop for ever. Its pictures go first: if that fails, the
 * shop is still on the list tomorrow and nothing is left behind.
 */
export async function deleteShop(businessId: string): Promise<boolean> {
  await deletePictures(businessId);
  const { rows } = await platformDb().execute(sql`select delete_closed_shop(${businessId}) as done`);
  return rows[0]!.done as boolean;
}
