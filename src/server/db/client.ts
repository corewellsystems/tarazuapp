import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool, types } from "pg";
import * as schema from "./schema";

// Money and quantities are big whole numbers. pg gives them as text by default.
const bigWholeNumber = 20;
types.setTypeParser(bigWholeNumber, (text) => {
  const value = Number(text);
  if (!Number.isSafeInteger(value)) throw new RangeError(`Number too large: ${text}`);
  return value;
});

// In development, files reload often. Keeping the pools avoids opening new connections each time.
const saved = globalThis as { tarazuPools?: Map<string, Pool> };
saved.tarazuPools ??= new Map();

export function poolFor(url: string | undefined): Pool {
  if (!url) throw new Error("A database address is missing in .env.local");
  const existing = saved.tarazuPools?.get(url);
  if (existing) return existing;

  const pool = new Pool({ connectionString: url, max: 8 });
  // Neon closes idle connections. The pool opens a new one, so this is not a crash.
  pool.on("error", (error) => console.warn("Idle database connection closed:", error.message));
  saved.tarazuPools?.set(url, pool);
  return pool;
}

export const pool = poolFor(process.env.DATABASE_URL);
export const db = drizzle(pool, { schema });
