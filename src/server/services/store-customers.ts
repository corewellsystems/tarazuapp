import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { and, eq, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { allowWrite, inBusiness, type Context } from "../auth/context";
import { onlineOrders, storeCustomers } from "../db/schema";
import { withBusiness } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, name, phone } from "./inputs";
import { checkPerson, findStore, limitTries } from "./store";

/** A customer's login in one shop's online store. It opens nothing else in Tarazu. */

const password = z.string().min(6).max(100);
const common = {
  phone,
  password,
  /** The order just placed, to put it under this login. */
  orderId: id.nullable().default(null),
  botToken: z.string().max(4000),
};
export const customerLoginInput = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("new"), name, ...common }),
  z.object({ kind: z.literal("existing"), ...common }),
]);

type Customer = typeof storeCustomers.$inferSelect;
export type StoreCustomer = Pick<Customer, "id" | "name" | "phone" | "city" | "address">;

/** Makes the login or checks it, and gives the pass the browser keeps. */
export async function openCustomer(slug: string, ip: string, input: z.infer<typeof customerLoginInput>): Promise<string> {
  const businessId = await findStore(slug);
  if (!businessId) throw new AppError("not_found", 404);
  await limitTries(`login:${ip}`, 20);
  await limitTries(`login:${businessId}:${input.phone}`, 10);
  await checkPerson(input.botToken, ip);
  const scrambled = input.kind === "new" ? await hashPassword(input.password) : null;

  return withBusiness(businessId, async (tx) => {
    let customer = await tx.query.storeCustomers.findFirst({ where: eq(storeCustomers.phone, input.phone) });
    if (input.kind === "new") {
      if (customer) throw new AppError("phone_used", 409);
      [customer] = await tx.insert(storeCustomers).values({ id: uuidv7(), businessId, name: input.name, phone: input.phone, password: scrambled! }).returning();
    } else if (!customer || !(await verifyPassword({ hash: customer.password, password: input.password }))) {
      throw new AppError("wrong_customer_login", 401);
    }
    if (input.orderId) {
      const isTheirs = and(eq(onlineOrders.id, input.orderId), eq(onlineOrders.phone, input.phone), isNull(onlineOrders.customerId));
      await tx.update(onlineOrders).set({ customerId: customer!.id }).where(isTheirs);
    }
    return makePass(customer!);
  });
}

const passDays = 90;

/** The password is part of the signature, so a new password signs out every device. */
function sign(customer: Customer, endsAt: string): string {
  const text = ["store-customer", customer.businessId, customer.id, endsAt, customer.password].join("|");
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET!).update(text).digest("base64url");
}

function makePass(customer: Customer): string {
  const endsAt = String(Date.now() + passDays * 24 * 60 * 60 * 1000);
  return [customer.id, endsAt, sign(customer, endsAt)].join(".");
}

/** Whose pass this is, in this shop. Null when it is wrong, old or another shop's. */
export async function customerFromPass(slug: string, pass: string | undefined): Promise<StoreCustomer | null> {
  const [customerId = "", endsAt = "", signature = ""] = pass?.split(".") ?? [];
  if (!id.safeParse(customerId).success || !(Number(endsAt) > Date.now())) return null;
  const businessId = await findStore(slug);
  if (!businessId) return null;
  const customer = await withBusiness(businessId, (tx) => tx.query.storeCustomers.findFirst({ where: eq(storeCustomers.id, customerId) }));
  if (!customer) return null;
  const [given, right] = [Buffer.from(signature), Buffer.from(sign(customer, endsAt))];
  if (given.length !== right.length || !timingSafeEqual(given, right)) return null;
  return { id: customer.id, name: customer.name, phone: customer.phone, city: customer.city, address: customer.address };
}

// ------------------------------------------------------------------ The cookie

const cookieName = (slug: string) => `store_${slug}`;
const cookieRules = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" } as const;

export async function signedInCustomer(slug: string): Promise<StoreCustomer | null> {
  return customerFromPass(slug, (await cookies()).get(cookieName(slug))?.value);
}

export async function keepPass(slug: string, pass: string): Promise<void> {
  (await cookies()).set(cookieName(slug), pass, { ...cookieRules, maxAge: passDays * 24 * 60 * 60 });
}

export async function dropPass(slug: string): Promise<void> {
  (await cookies()).set(cookieName(slug), "", { ...cookieRules, maxAge: 0 });
}

// --------------------------------------------------------------- The shop's side

export const customerPhone = z.object({ phone });

/** For a customer who forgot. The shop sends it to that number, so only its owner gets it. */
export async function newCustomerPassword(context: Context, input: z.infer<typeof customerPhone>): Promise<{ password: string; name: string; phone: string }> {
  allowWrite(context, "store.manage", "store");
  const fresh = String(randomInt(10_000_000, 100_000_000));
  const scrambled = await hashPassword(fresh);
  return inBusiness(context, async (tx) => {
    const [customer] = await tx.update(storeCustomers).set({ password: scrambled }).where(eq(storeCustomers.phone, input.phone)).returning();
    if (!customer) throw new AppError("no_customer_login", 404);
    await record(tx, context, "store.customer_password", customer.id, { name: customer.name });
    return { password: fresh, name: customer.name, phone: customer.phone };
  });
}
