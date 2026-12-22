import { dueReminders, remind } from "@/server/platform/reminders";

export const maxDuration = 60;

/**
 * Vercel opens this every morning at 10 in Pakistan (vercel.json). It needs no
 * password: it takes no input, tells nothing, and never sends a reminder twice.
 */
export async function GET(): Promise<Response> {
  for (const due of await dueReminders()) await remind(due);
  return new Response(null, { status: 204 });
}
