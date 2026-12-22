import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { redirect } from "next/navigation";
import { answer, readBody } from "../api";
import { getLogin } from "../auth/context";
import { poolFor } from "../db/client";
import * as schema from "../db/schema";
import { AppError } from "../errors";
import { isLocalTest } from "../local-test";
import type { z } from "zod";

/**
 * The Corewell admin panel has its own database role. It can see plans and
 * payments, and the database refuses it any shop's sales, items or khata.
 */
export const platformDb = () => drizzle(poolFor(process.env.DATABASE_PLATFORM_URL), { schema });

type Admin = { id: string; name: string; hasTwoFactor: boolean };

export async function getAdmin(): Promise<Admin | null> {
  const login = await getLogin();
  if (!login?.user.isPlatformAdmin) return null;
  const hasTwoFactor = Boolean(login.user.twoFactorEnabled);
  // On the real site an admin must use two-step sign in.
  if (!hasTwoFactor && !isLocalTest) return null;
  return { id: login.user.id, name: login.user.name, hasTwoFactor };
}

/**
 * For pages. An admin without two-step sign in is asked to turn it on. Anyone
 * else is sent away without being told the page exists.
 */
export async function adminPage(): Promise<Admin> {
  const admin = await getAdmin();
  if (admin) return admin;
  redirect((await getLogin())?.user.isPlatformAdmin ? "/two-step" : "/app");
}

/** For the panel's own API addresses. */
export function adminRoute<Body = undefined>(
  schema: z.ZodType<Body> | null,
  handle: (call: { admin: Admin; body: Body; params: Record<string, string> }) => Promise<unknown>,
) {
  return (request: Request, extra: { params: Promise<Record<string, string>> }) =>
    answer(request, async () => {
      const admin = await getAdmin();
      if (!admin) throw new AppError("not_found", 404);
      const body = schema ? await readBody(request, schema) : undefined;
      return handle({ admin, body: body as Body, params: await extra.params });
    });
}
