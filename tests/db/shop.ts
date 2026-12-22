import { uuidv7 } from "uuidv7";
import { loadContext, type Context } from "@/server/auth/context";
import { pool, poolFor } from "@/server/db/client";
import { user } from "@/server/db/schema";
import { db } from "@/server/db/client";
import { createBusiness } from "@/server/services/business";
import { removeShops } from "../../scripts/remove-shops";
import { saveItem, type ItemInput } from "@/server/services/items";
import { listMethods } from "@/server/services/payments";

const admin = poolFor(process.env.DATABASE_ADMIN_URL);

export const one = 1000; // one piece
export const rupees = (amount: number) => Math.round(amount * 100);

/** Opens a real shop for a test. Everything it made is deleted at the end. */
export async function openTestShop() {
  const owner = { id: uuidv7(), name: "Test Owner", email: `${uuidv7()}@test.invalid` };
  await db.insert(user).values({ ...owner, emailVerified: true });
  await createBusiness(owner.id, { name: "Testing Shop", kind: "general", phone: "03001234567", city: "Karachi" });
  const context = (await loadContext(owner))!;
  const methods = await listMethods(context);
  const methodId = (name: string) => methods.find((method) => method.name === name)!.id;

  return {
    owner,
    context,
    cash: methodId("Cash"),
    wallet: methodId("JazzCash"),
    /** The same shop seen by a cashier, who cannot give discounts. */
    asCashier: async (): Promise<Context> => {
      const { permissionsOf } = await import("@/shared/permissions");
      return { ...context, role: "cashier", permissions: permissionsOf("cashier", null) };
    },
    addItem: async (item: Partial<ItemInput> & { salePrice: number }) => {
      const id = uuidv7();
      await saveItem(context, {
        id,
        name: `Item ${id.slice(-6)}`,
        nameUr: null,
        category: null,
        brand: null,
        parentId: null,
        variant: null,
        unit: "piece",
        taxRate: 0,
        lowStockAt: 0,
        tracksStock: true,
        imageKey: null,
        active: true,
        barcodes: [],
        packs: [],
        opening: null,
        ...item,
      });
      return id;
    },
    close: async () => {
      await removeTestShop(context.business.id, owner.id);
      await Promise.all([pool.end(), admin.end()]);
    },
  };
}

export type TestShop = Awaited<ReturnType<typeof openTestShop>>;

/** Turns a test shop into a demo shop, as scripts/demo does. */
export const makeDemo = (id: string) => admin.query("update businesses set is_demo = true where id = $1", [id]);

/** Deletes one test shop and its owner. */
export async function removeTestShop(id: string, ownerId: string) {
  await removeShops(admin, [id]);
  await admin.query("delete from auth.users where id = $1 and email like '%@test.invalid'", [ownerId]);
}
