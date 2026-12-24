import { sql } from "drizzle-orm";
import { db } from "@/server/db/client";
import { helpWhatsapp } from "@/server/help";
import { oldestApp } from "@/shared/mobile-app";

/** Is the system running, and can it reach the database? The mobile app also reads the oldest version that may be used, and our help number. */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, oldestApp, helpWhatsapp: await helpWhatsapp() });
  } catch (error) {
    console.error("Health check failed:", error);
    return Response.json({ ok: false }, { status: 503 });
  }
}
