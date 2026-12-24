import { deleteShop, shopsToDelete } from "@/server/platform/closed-shops";
import { dueReminders, remind } from "@/server/platform/reminders";

export const maxDuration = 60;

/**
 * Vercel opens this every morning at 10 in Pakistan (vercel.json). It needs no
 * password: it takes no input, tells nothing, never sends a reminder twice, and
 * deletes only shops that their owners closed more than 30 days ago.
 */
export async function GET(): Promise<Response> {
  for (const due of await dueReminders()) await remind(due);
  for (const businessId of await shopsToDelete()) {
    // One that fails is tried again tomorrow, and does not hold up the others.
    await deleteShop(businessId).catch((error: unknown) => console.error(`Shop ${businessId} was not deleted:`, error));
  }
  return new Response(null, { status: 204 });
}
