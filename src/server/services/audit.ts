import "server-only";
import { desc, eq } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { allowRead, inBusiness, type Context } from "../auth/context";
import { auditLog, user } from "../db/schema";
import type { BusinessDb } from "../db/with-business";

/** Remembers who did something important, in the same save as the thing itself. */
export async function record(
  tx: BusinessDb,
  context: Context,
  action: string,
  subjectId?: string,
  details?: Record<string, unknown>,
): Promise<void> {
  await tx.insert(auditLog).values({
    id: uuidv7(),
    businessId: context.business.id,
    userId: context.user.id,
    action,
    subjectId,
    details,
  });
}

export function listActivity(context: Context) {
  allowRead(context, "activity.view", "activity_log");
  return inBusiness(context, (tx) =>
    tx
      .select({
        id: auditLog.id,
        at: auditLog.createdAt,
        person: user.name,
        action: auditLog.action,
        details: auditLog.details,
      })
      .from(auditLog)
      .leftJoin(user, eq(user.id, auditLog.userId))
      .orderBy(desc(auditLog.createdAt))
      .limit(300),
  );
}
