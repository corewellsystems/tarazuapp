import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";
import { daysToReopen } from "@/shared/close-shop";
import { auth } from "../auth/auth";
import { getLogin, inBusiness, loadContext, notInDemo, type Context } from "../auth/context";
import { businesses } from "../db/schema";
import { shopClosedEmail } from "../emails";
import { AppError } from "../errors";
import { sendMail } from "../mail";
import { record } from "./audit";
import { limitTries } from "./store";

/**
 * Deleting an account. The shop closes at once, for everyone. For 30 days its
 * owner can open it again. Then platform/closed-shops.ts deletes everything.
 */

export const closeInput = z.object({ password: z.string().min(1).max(200) });

/** Works after the plan has ended too: nobody has to pay to leave. */
function ownerOnly(context: Context): void {
  if (context.role !== "owner") throw new AppError("not_allowed", 403);
  notInDemo(context);
}

/** A phone left open on the counter must not be enough to close the shop. */
export async function checkPassword(context: Context, password: string): Promise<void> {
  await limitTries(`close:${context.user.id}`, 5);
  const isRight = await auth.api
    .verifyPassword({ body: { password }, headers: await headers() })
    .then((answer) => answer.status)
    .catch(() => false);
  if (!isRight) throw new AppError("wrong_password", 403);
}

export async function closeShop(context: Context): Promise<void> {
  ownerOnly(context);
  await inBusiness(context, async (tx) => {
    await tx.update(businesses).set({ closedAt: new Date() }).where(eq(businesses.id, context.business.id));
    await record(tx, context, "shop.closed");
  });
}

export const tellClosed = (context: Context) =>
  sendMail(context.user.email, shopClosedEmail(context.business.name, new Date(Date.now() + daysToReopen * 24 * 60 * 60 * 1000)));

/** The signed-in person's closed shop, or null. */
export async function getClosedShop(): Promise<Context | null> {
  const login = await getLogin();
  const context = login && (await loadContext(login.user, { evenClosed: true }));
  return context?.business.closedAt ? context : null;
}

export function reopenShop(context: Context): Promise<void> {
  ownerOnly(context);
  return inBusiness(context, async (tx) => {
    await tx.update(businesses).set({ closedAt: null }).where(eq(businesses.id, context.business.id));
    await record(tx, context, "shop.reopened");
  });
}
