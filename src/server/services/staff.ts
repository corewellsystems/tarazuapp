import "server-only";
import { asc, eq } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { givablePermissions, roles } from "@/shared/permissions";
import { planDetails, planHas } from "@/shared/plans";
import { auth } from "../auth/auth";
import { allowRead, allowSetup, inBusiness, type Context } from "../auth/context";
import { memberships, user } from "../db/schema";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, name } from "./inputs";

const password = z.string().min(8).max(128);

const access = {
  name: name,
  role: z.enum(roles).exclude(["owner"]),
  permissions: z.array(z.enum(givablePermissions as [string, ...string[]])).nullable(),
  /** Null means every branch. */
  branchIds: z.array(id).min(1).nullable(),
};

export const newStaff = z.object({
  ...access,
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{2,20}$/),
  password,
});
export const staffChange = z.object({ ...access, active: z.boolean() });
export const staffPassword = z.object({ password });

export function listStaff(context: Context) {
  allowRead(context, "staff.manage");
  return inBusiness(context, (tx) =>
    tx
      .select({
        id: memberships.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: memberships.role,
        permissions: memberships.permissions,
        branchIds: memberships.branchIds,
        active: memberships.active,
      })
      .from(memberships)
      .innerJoin(user, eq(user.id, memberships.userId))
      .orderBy(asc(memberships.createdAt)),
  );
}

function checkRole(context: Context, role: string): void {
  if (role === "custom" && !planHas(context.plan, "custom_roles")) throw new AppError("plan_locked", 403);
}

/** Makes a login with a username, because most staff have no email. */
export async function addStaff(context: Context, input: z.infer<typeof newStaff>) {
  allowSetup(context, "staff.manage", "staff_roles");
  checkRole(context, input.role);

  const login = await auth.$context;
  const hash = await login.password.hash(input.password);
  const username = `${input.username}.${context.business.code}`;
  if (await login.internalAdapter.findUserByEmail(`${username}@staff.tarazu.invalid`)) {
    throw new AppError("already_exists", 409);
  }

  const active = await inBusiness(context, (tx) => tx.$count(memberships, eq(memberships.active, true)));
  if (active >= planDetails[context.plan].users) throw new AppError("user_limit", 403);

  const person = await login.internalAdapter.createUser(
    {
      name: input.name,
      username,
      displayUsername: username,
      // Not a real address. ".invalid" can never receive mail.
      email: `${username}@staff.tarazu.invalid`,
      emailVerified: true,
    },
    { method: "admin" },
  );
  await login.internalAdapter.linkAccount({
    userId: person.id,
    accountId: person.id,
    providerId: "credential",
    password: hash,
  });

  return inBusiness(context, async (tx) => {
    const membershipId = uuidv7();
    await tx.insert(memberships).values({
      id: membershipId,
      businessId: context.business.id,
      userId: person.id,
      role: input.role,
      permissions: input.role === "custom" ? (input.permissions as never) : null,
      branchIds: input.branchIds,
    });
    await record(tx, context, "staff.added", membershipId, { name: input.name, role: input.role });
    return { id: membershipId, username };
  });
}

export async function updateStaff(context: Context, staffId: string, input: z.infer<typeof staffChange>) {
  allowSetup(context, "staff.manage");
  checkRole(context, input.role);

  const userId = await inBusiness(context, async (tx) => {
    const member = await tx.query.memberships.findFirst({ where: eq(memberships.id, staffId) });
    if (!member || member.role === "owner") throw new AppError("not_found", 404);
    if (input.active && !member.active) {
      const active = await tx.$count(memberships, eq(memberships.active, true));
      if (active >= planDetails[context.plan].users) throw new AppError("user_limit", 403);
    }
    await tx
      .update(memberships)
      .set({
        role: input.role,
        permissions: input.role === "custom" ? (input.permissions as never) : null,
        branchIds: input.branchIds,
        active: input.active,
      })
      .where(eq(memberships.id, staffId));
    await record(tx, context, "staff.changed", staffId, { name: input.name, role: input.role, active: input.active });
    return member.userId;
  });

  const login = await auth.$context;
  await login.internalAdapter.updateUser(userId, { name: input.name });
  if (!input.active) await login.internalAdapter.deleteUserSessions(userId);
}

/** The owner sets it, because staff have no email to reset it with. Signs them out everywhere. */
export async function setStaffPassword(context: Context, staffId: string, newPassword: string) {
  allowSetup(context, "staff.manage");
  const userId = await inBusiness(context, async (tx) => {
    const member = await tx.query.memberships.findFirst({ where: eq(memberships.id, staffId) });
    if (!member || member.role === "owner") throw new AppError("not_found", 404);
    await record(tx, context, "staff.password", staffId);
    return member.userId;
  });

  const login = await auth.$context;
  await login.internalAdapter.updatePassword(userId, await login.password.hash(newPassword));
  await login.internalAdapter.deleteUserSessions(userId);
}
