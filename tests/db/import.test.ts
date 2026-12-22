import { afterAll, beforeAll, expect, test } from "vitest";
import { uuidv7 } from "uuidv7";
import { sql } from "drizzle-orm";
import { inBusiness } from "@/server/auth/context";
import { rowsOf } from "@/server/db/with-business";
import { importInput, importItems } from "@/server/services/import-items";
import { listSales, makeSale, saleFilter, saleInput } from "@/server/services/sales";
import { itemFilter, listItems } from "@/server/services/items";
import { one, openTestShop, rupees, type TestShop } from "./shop";

let shop: TestShop;
beforeAll(async () => {
  shop = await openTestShop();
});
afterAll(() => shop?.close());

const row = (name: string, more: object = {}) => ({ name, nameUr: null, category: "Grocery", brand: null, unit: "piece", salePrice: rupees(100), barcode: null, quantity: 0, unitCost: 0, ...more });
const read = (rows: object[]) => importInput.parse({ rows });

test("a sheet adds items with stock and cost, and the same sheet twice adds nothing", async () => {
  const sheet = read([
    row("Sugar", { unit: "kg", barcode: "111", quantity: 12_500, unitCost: rupees(140) }),
    row("Salt"),
    // The same barcode again, and the same name in other letters.
    row("Sugar White", { barcode: "111" }),
    row("SALT"),
  ]);
  expect(await importItems(shop.context, sheet)).toMatchObject({ added: 2 });
  expect(await importItems(shop.context, sheet)).toMatchObject({ added: 0 });

  const items = await listItems(shop.context, itemFilter.parse({}));
  expect(items.map((item) => item.name).sort()).toEqual(["Salt", "Sugar"]);
  const [stock] = await inBusiness(shop.context, (tx) =>
    rowsOf<{ quantity: number; value: number }>(tx, sql`select (select sum(quantity) from stock_on_hand)::bigint as quantity, (select sum(value) from stock_values)::bigint as value`),
  );
  expect(stock).toEqual({ quantity: 12_500, value: rupees(1750) });
});

test("2,000 items come in at once", async () => {
  const many = read(Array.from({ length: 2000 }, (_, index) => row(`Bulk ${index}`, { barcode: `B${index}`, quantity: one, unitCost: rupees(5) })));
  expect(await importItems(shop.context, many)).toMatchObject({ added: 2000 });
});

test("a cashier cannot import, and a lower price without internet is kept but written down", async () => {
  const cashier = await shop.asCashier();
  expect(() => importItems(cashier, read([row("Other")]))).toThrow();

  const soap = await shop.addItem({ salePrice: rupees(100) });
  const bill = (more: object) =>
    saleInput.parse({ id: uuidv7(), lines: [{ itemId: soap, packId: null, quantity: one, unitPrice: rupees(60) }], payments: [{ methodId: shop.cash, amount: rupees(60) }], ...more });
  await expect(makeSale(cashier, bill({}))).rejects.toMatchObject({ code: "discount_not_allowed" });
  const kept = await makeSale(cashier, bill({ offlineCode: "A1-TEST" }));
  const log = await inBusiness(shop.context, (tx) => rowsOf<{ action: string }>(tx, sql`select action from audit_log where subject_id = ${kept.id}`));
  expect(log.map((one) => one.action)).toContain("sale.offline_discount");
  // The customer comes back with the receipt that was printed without internet.
  const found = await listSales(shop.context, saleFilter.parse({ search: "A1-TEST" }));
  expect(found).toMatchObject([{ id: kept.id, offlineCode: "A1-TEST" }]);
});
