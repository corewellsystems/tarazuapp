import { sql } from "drizzle-orm";
import { db } from "@/server/db/client";

/** Is the app running, and can it reach the database? */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json({ ok: false }, { status: 503 });
  }
}
