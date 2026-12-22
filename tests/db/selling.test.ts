import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { uuidv7 } from "uuidv7";
import { inBusiness } from "@/server/auth/context";
import { rowsOf } from "@/server/db/with-business";
import { saveParty, getParty } from "@/server/services/parties";
import { addKhataPayment, addMoneyEntry, cancelPayment, listMethodBalances } from "@/server/services/payments";
import { cancelPurchase, getPurchase, makePurchase, returnPurchase } from "@/server/services/purchases";
import { closeRegister, getRegister, openRegister } from "@/server/services/register";
import { cancelReturn, returnSale } from "@/server/services/returns";
import { cancelSale, getSale, makeSale, saleInput } from "@/server/services/sales";
import { adjustStock, makeTransfer } from "@/server/services/stock";
import { addBranch } from "@/server/services/business";
import { one, openTestShop, rupees, type TestShop } from "./shop";

let shop: TestShop;
beforeAll(async () => {
  shop = await openTestShop();
});
afterAll(() => shop?.close());

type Line = { itemId: string; quantity: number; unitPrice: number; packId?: string | null };

const sell = (lines: Line[], more: Record<string, unknown> = {}, context = shop.context) =>
  makeSale(context, saleInput.parse({ id: uuidv7(), lines: lines.map((line) => ({ packId: null, ...line })), ...more }));
const payCash = (amount: number) => ({ payments: [{ methodId: shop.cash, amount: rupees(amount) }] });
const buy = (lines: Line[], more: Record<string, unknown> = {}) =>
  makePurchase(shop.context, {
    id: uuidv7(),
    partyId: null,
    supplierBill: null,
    discount: null,
    charges: 0,
    payments: [],
    dueOn: null,
    note: null,
    replacesId: null,
    lines: lines.map((line) => ({ packId: null, ...line })),
    ...more,
  });

const addParty = async (more: Record<string, unknown> = {}) => {
  const id = uuidv7();
  await saveParty(shop.context, {
    id,
    name: `Party ${id.slice(-6)}`,
    phone: null,
    address: null,
    area: null,
    isCustomer: true,
    isSupplier: true,
    openingAmount: 0,
    openingSide: "they_owe",
    creditLimit: null,
    creditDays: null,
    priceListId: null,
    active: true,
    ...more,
  });
  return id;
};

const stock = async (itemId: string, branchId = shop.context.branch.id) => {
  const rows = await inBusiness(shop.context, (tx) =>
    rowsOf<{ quantity: number }>(tx, sql`select quantity from stock_on_hand where item_id = ${itemId} and branch_id = ${branchId}`),
  );
  return (rows[0]?.quantity ?? 0) / one;
};
const profitOf = async (itemId: string) => {
  const [row] = await inBusiness(shop.context, (tx) =>
    rowsOf<{ net: number; cost: number; missing: number }>(
      tx,
      sql`select sum(net)::bigint as net, sum(cost)::bigint as cost, sum(missing)::bigint as missing from sale_lines where item_id = ${itemId}`,
    ),
  );
  return { net: row!.net / 100, cost: row!.cost / 100, missing: row!.missing / one };
};
const valueOf = async (itemId: string) => {
  const [row] = await inBusiness(shop.context, (tx) =>
    rowsOf<{ value: number }>(tx, sql`select value from stock_values where item_id = ${itemId}`),
  );
  return (row?.value ?? 0) / 100;
};
const cashInHand = async () => (await listMethodBalances(shop.context)).find((method) => method.kind === "cash")!.balance / 100;
const balanceOf = async (partyId: string) => (await getParty(shop.context, partyId)).balance / 100;
const opening = (pieces: number, totalCost: number) => ({ quantity: pieces * one, cost: rupees(totalCost) });
const code = (expected: string) => expect.objectContaining({ code: expected });

describe("a cash sale", () => {
  test("saves the server's own total, the change, the stock and the cash", async () => {
    const soap = await shop.addItem({ salePrice: rupees(120), opening: opening(10, 600) });
    const before = await cashInHand();
    const result = await sell([{ itemId: soap, quantity: 3 * one, unitPrice: rupees(120) }], payCash(500));
    expect(result).toMatchObject({ grandTotal: rupees(360), change: rupees(140), balance: 0 });
    expect(await stock(soap)).toBe(7);
    expect((await cashInHand()) - before).toBe(360);
    expect(await profitOf(soap)).toEqual({ net: 360, cost: 180, missing: 0 });
  });

  test("sending the same bill twice saves it once", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(10, 600) });
    const input = saleInput.parse({
      id: uuidv7(),
      lines: [{ itemId: soap, packId: null, quantity: one, unitPrice: rupees(100) }],
      ...payCash(100),
    });
    await makeSale(shop.context, input);
    await makeSale(shop.context, input);
    expect(await stock(soap)).toBe(9);
  });

  test("cancelling puts back the stock and the cash", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(5, 300) });
    const before = await cashInHand();
    const { id } = await sell([{ itemId: soap, quantity: 2 * one, unitPrice: rupees(100) }], payCash(200));
    await cancelSale(shop.context, id, "Wrong item");
    expect([await stock(soap), await cashInHand()]).toEqual([5, before]);
    await expect(cancelSale(shop.context, id, null)).rejects.toEqual(code("already_cancelled"));
  });

  test("correcting a bill cancels the old one and links the new one", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(5, 300) });
    const first = await sell([{ itemId: soap, quantity: 3 * one, unitPrice: rupees(100) }], payCash(300));
    const second = await sell([{ itemId: soap, quantity: 1 * one, unitPrice: rupees(100) }], { ...payCash(100), replacesId: first.id });
    const old = await getSale(shop.context, first.id);
    expect([old.cancelledAt === null, old.replacedById, await stock(soap)]).toEqual([false, second.id, 4]);
  });

  test("five counters saving at once get five different numbers, with none skipped", async () => {
    const soap = await shop.addItem({ salePrice: rupees(10), opening: opening(50, 250) });
    const bills = await Promise.all(
      Array.from({ length: 5 }, () => sell([{ itemId: soap, quantity: one, unitPrice: rupees(10) }], payCash(10))),
    );
    const serials = bills.map((bill) => (bill as { serial: number }).serial).sort((a, b) => a - b);
    expect(serials).toEqual(Array.from({ length: 5 }, (_, i) => serials[0]! + i));
  });
});

describe("cost, first in first out", () => {
  test("uses the older stock first, then the newer", async () => {
    const tea = await shop.addItem({ salePrice: rupees(100) });
    await buy([{ itemId: tea, quantity: 10 * one, unitPrice: rupees(60) }], payCash(600));
    await buy([{ itemId: tea, quantity: 10 * one, unitPrice: rupees(80) }], payCash(800));
    await sell([{ itemId: tea, quantity: 15 * one, unitPrice: rupees(100) }], payCash(1500));
    expect(await profitOf(tea)).toEqual({ net: 1500, cost: 1000, missing: 0 });
    expect(await valueOf(tea)).toBe(400);
  });

  test("selling before entering the purchase corrects itself", async () => {
    const milk = await shop.addItem({ salePrice: rupees(100) });
    await sell([{ itemId: milk, quantity: 5 * one, unitPrice: rupees(100) }], payCash(500));
    expect(await profitOf(milk)).toEqual({ net: 500, cost: 0, missing: 5 });

    // 10 at Rs 70, with Rs 50 freight, so each really cost Rs 75.
    await buy([{ itemId: milk, quantity: 10 * one, unitPrice: rupees(70) }], { ...payCash(750), charges: rupees(50) });
    expect(await profitOf(milk)).toEqual({ net: 500, cost: 375, missing: 0 });
    expect([await stock(milk), await valueOf(milk)]).toEqual([5, 375]);
  });

  test("a carton of 12 is 12 pieces", async () => {
    const pack = { id: uuidv7(), name: "Carton", size: 12 * one, salePrice: rupees(1100), barcode: null };
    const oil = await shop.addItem({ salePrice: rupees(100), packs: [pack] });
    await buy([{ itemId: oil, packId: pack.id, quantity: 2 * one, unitPrice: rupees(960) }], payCash(1920));
    await sell([{ itemId: oil, packId: pack.id, quantity: one, unitPrice: rupees(1100) }], payCash(1100));
    await sell([{ itemId: oil, quantity: one, unitPrice: rupees(100) }], payCash(100));
    expect([await stock(oil), await profitOf(oil)]).toEqual([11, { net: 1200, cost: 1040, missing: 0 }]);
  });

  test("damaged stock is a loss, not a sale", async () => {
    const glass = await shop.addItem({ salePrice: rupees(100), opening: opening(10, 500) });
    await adjustStock(shop.context, { id: uuidv7(), itemId: glass, reason: "damaged", quantity: 2 * one, unitCost: null, note: null });
    expect([await stock(glass), await valueOf(glass), await profitOf(glass).then((p) => p.cost)]).toEqual([8, 400, 0]);
  });

  test("a stock count sets what is really on the shelf", async () => {
    const pen = await shop.addItem({ salePrice: rupees(20), opening: opening(10, 100) });
    await adjustStock(shop.context, { id: uuidv7(), itemId: pen, reason: "count", quantity: 7 * one, unitCost: null, note: null });
    expect(await stock(pen)).toBe(7);
  });

  test("matches a separate hand calculation over 120 random movements", async () => {
    const item = await shop.addItem({ salePrice: rupees(100) });
    const random = seeded(1947);
    const batches: { quantity: number; cost: number }[] = [];
    const uses: { id: string; quantity: number }[] = [];
    const rows: string[] = [];
    const start = Date.now() - 1000 * 3600 * 24;
    for (let i = 0; i < 120; i += 1) {
      const id = uuidv7();
      const quantity = 1 + Math.floor(random() * 9000);
      const isIn = random() < 0.45;
      const cost = isIn ? Math.floor(random() * 500_000) : 0;
      if (isIn) batches.push({ quantity, cost });
      else uses.push({ id, quantity });
      rows.push(
        `('${id}', '${shop.context.business.id}', '${shop.context.branch.id}', '${item}', ${isIn ? quantity : -quantity}, ${cost}, '${isIn ? "found" : "lost"}', '${new Date(start + i * 1000).toISOString()}', 'test')`,
      );
    }
    const costs = await inBusiness(shop.context, async (tx) => {
      await tx.execute(
        sql.raw(`insert into stock_adjustments (id, business_id, branch_id, item_id, quantity, cost, reason, adjusted_at, created_by) values ${rows.join(",")}`),
      );
      return rowsOf<{ id: string; cost: number; missing: number }>(
        tx,
        sql`select line_id as id, cost, missing from use_costs where item_id = ${item}`,
      );
    });

    // The slow, obvious way: walk through every batch for every use.
    let piece = 0;
    const costUpTo = (position: number) => {
      let cost = 0;
      let first = 0;
      for (const batch of batches) {
        const taken = Math.min(Math.max(position - first, 0), batch.quantity);
        cost += (batch.cost * taken) / batch.quantity;
        first += batch.quantity;
      }
      return { cost: Math.round(cost), covered: Math.min(position, first) };
    };
    for (const use of uses) {
      const from = costUpTo(piece);
      const to = costUpTo(piece + use.quantity);
      piece += use.quantity;
      const row = costs.find((one) => one.id === use.id)!;
      expect(Math.abs(row.cost - (to.cost - from.cost))).toBeLessThanOrEqual(1);
      expect(row.missing).toBe(use.quantity - (to.covered - from.covered));
    }
  });
});

describe("udhaar and khata", () => {
  test("needs a customer", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100) });
    await expect(sell([{ itemId: soap, quantity: one, unitPrice: rupees(100) }])).rejects.toEqual(code("udhaar_needs_customer"));
  });

  test("the balance follows bills, payments and returns", async () => {
    const ahmed = await addParty({ openingAmount: rupees(200) });
    const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(20, 1000) });
    const { id } = await sell([{ itemId: soap, quantity: 10 * one, unitPrice: rupees(100) }], { partyId: ahmed, ...payCash(300) });
    expect(await balanceOf(ahmed)).toBe(900); // 200 + 1,000 - 300

    await addKhataPayment(shop.context, { id: uuidv7(), partyId: ahmed, direction: "in", methodId: shop.wallet, amount: rupees(500), note: null });
    expect(await balanceOf(ahmed)).toBe(400);

    const bill = await getSale(shop.context, id);
    await returnSale(shop.context, {
      id: uuidv7(),
      saleId: id,
      lines: [{ saleItemId: bill.lines[0]!.id, quantity: 2 * one, backInStock: true }],
      refunds: [],
      reason: null,
    });
    expect([await balanceOf(ahmed), await stock(soap)]).toEqual([200, 12]);
  });

  test("the limit stops a cashier, and the owner can go over it", async () => {
    const ali = await addParty({ creditLimit: rupees(500) });
    const soap = await shop.addItem({ salePrice: rupees(300) });
    const line = [{ itemId: soap, quantity: 2 * one, unitPrice: rupees(300) }];
    const cashier = await shop.asCashier();
    await expect(sell(line, { partyId: ali }, cashier)).rejects.toEqual(code("credit_limit"));
    await expect(sell(line, { partyId: ali, overLimit: true }, cashier)).rejects.toEqual(code("credit_limit"));
    await sell(line, { partyId: ali, overLimit: true });
    expect(await balanceOf(ali)).toBe(600);
  });

  test("a wallet cannot pay more than the bill", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100) });
    const pay = { payments: [{ methodId: shop.wallet, amount: rupees(150) }] };
    await expect(sell([{ itemId: soap, quantity: one, unitPrice: rupees(100) }], pay)).rejects.toEqual(code("payment_too_much"));
  });
});

describe("a cashier", () => {
  test("cannot lower a price or give a discount", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100) });
    const cashier = await shop.asCashier();
    const line = { itemId: soap, quantity: one, unitPrice: rupees(100) };
    await expect(sell([{ ...line, unitPrice: rupees(90) }], payCash(90), cashier)).rejects.toEqual(code("discount_not_allowed"));
    await expect(
      sell([line], { ...payCash(90), discount: { kind: "amount", amount: rupees(10) } }, cashier),
    ).rejects.toEqual(code("discount_not_allowed"));
    await sell([line], payCash(100), cashier);
  });

  test("cannot cancel bills, buy stock or correct it", async () => {
    const cashier = await shop.asCashier();
    expect(() => cancelSale(cashier, uuidv7(), null)).toThrow(code("not_allowed"));
    expect(() => cancelPurchase(cashier, uuidv7(), null)).toThrow(code("not_allowed"));
    expect(() => adjustStock(cashier, { id: uuidv7(), itemId: uuidv7(), reason: "lost", quantity: one, unitCost: null, note: null })).toThrow(
      code("not_allowed"),
    );
  });
});

test("when the plan has ended, nothing can be added", () => {
  const ended = { ...shop.context, isReadOnly: true };
  expect(() => makeSale(ended, saleInput.parse({ id: uuidv7(), lines: [{ itemId: uuidv7(), packId: null, quantity: one, unitPrice: 1 }] }))).toThrow(
    code("plan_ended"),
  );
});

describe("returns", () => {
  test("gives back exactly what was paid, piece by piece, and never more", async () => {
    const soap = await shop.addItem({ salePrice: rupees(33.35), opening: opening(10, 200) });
    const before = await cashInHand();
    // 3 at 33.35 = 100.05, less a Rs 10 discount = 90.05, rounded to 90.
    const { id } = await sell([{ itemId: soap, quantity: 3 * one, unitPrice: rupees(33.35) }], {
      ...payCash(90),
      discount: { kind: "amount", amount: rupees(10) },
    });
    const line = (await getSale(shop.context, id)).lines[0]!.id;
    const giveBack = (pieces: number, amount: number) =>
      returnSale(shop.context, {
        id: uuidv7(),
        saleId: id,
        lines: [{ saleItemId: line, quantity: pieces * one, backInStock: true }],
        refunds: [{ methodId: shop.cash, amount: rupees(amount) }],
        reason: null,
      });
    await expect(giveBack(1, 50)).rejects.toEqual(code("refund_mismatch"));
    await giveBack(1, 30);
    await giveBack(2, 60);
    await expect(giveBack(1, 30)).rejects.toEqual(code("too_much_returned"));
    expect([await cashInHand(), await stock(soap)]).toEqual([before, 10]);
  });

  test("a damaged return gives the money back but not the stock", async () => {
    const cup = await shop.addItem({ salePrice: rupees(100), opening: opening(10, 600) });
    const { id } = await sell([{ itemId: cup, quantity: 2 * one, unitPrice: rupees(100) }], payCash(200));
    const line = (await getSale(shop.context, id)).lines[0]!.id;
    const returnId = uuidv7();
    await returnSale(shop.context, {
      id: returnId,
      saleId: id,
      lines: [{ saleItemId: line, quantity: one, backInStock: false }],
      refunds: [{ methodId: shop.cash, amount: rupees(100) }],
      reason: "Broken",
    });
    expect([await stock(cup), await profitOf(cup)]).toEqual([8, { net: 100, cost: 120, missing: 0 }]);
    await expect(cancelSale(shop.context, id, null)).rejects.toEqual(code("has_returns"));
    await cancelReturn(shop.context, returnId, null);
    expect(await profitOf(cup)).toEqual({ net: 200, cost: 120, missing: 0 });
  });
});

describe("purchases", () => {
  test("udhaar from a supplier, then a return", async () => {
    const supplier = await addParty();
    const oil = await shop.addItem({ salePrice: rupees(600) });
    const purchase = await buy([{ itemId: oil, quantity: 10 * one, unitPrice: rupees(500) }], {
      partyId: supplier,
      charges: rupees(100),
      ...payCash(2000),
    });
    expect([await balanceOf(supplier), await stock(oil), await valueOf(oil)]).toEqual([-3100, 10, 5100]);

    const line = (await getPurchase(shop.context, purchase.id)).lines[0]!.id;
    await returnPurchase(shop.context, {
      id: uuidv7(),
      purchaseId: purchase.id,
      lines: [{ purchaseItemId: line, quantity: 2 * one }],
      refunds: [],
      reason: null,
    });
    // The supplier takes off 2 x 500. The freight on those two stays a cost of the shop.
    expect([await balanceOf(supplier), await stock(oil), await valueOf(oil)]).toEqual([-2100, 8, 4080]);
  });

  test("needs a supplier when it is not fully paid", async () => {
    const oil = await shop.addItem({ salePrice: rupees(600) });
    await expect(buy([{ itemId: oil, quantity: one, unitPrice: rupees(500) }], payCash(100))).rejects.toEqual(code("supplier_needed"));
  });
});

describe("the cash drawer", () => {
  test("knows what should be inside, and locks its bills once counted", async () => {
    const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(10, 500) });
    const shiftId = uuidv7();
    await openRegister(shop.context, { id: shiftId, openingCash: rupees(1000) });
    await expect(openRegister(shop.context, { id: uuidv7(), openingCash: 0 })).rejects.toEqual(code("drawer_already_open"));

    const { id } = await sell([{ itemId: soap, quantity: 3 * one, unitPrice: rupees(100) }], {
      payments: [
        { methodId: shop.cash, amount: rupees(250) },
        { methodId: shop.wallet, amount: rupees(100) },
      ],
    });
    const expenseId = uuidv7();
    await addMoneyEntry(shop.context, { id: expenseId, kind: "expense", methodId: shop.cash, amount: rupees(50), category: "Tea and food", note: null });
    const wrong = uuidv7();
    await addMoneyEntry(shop.context, { id: wrong, kind: "expense", methodId: shop.cash, amount: rupees(999), category: "Other", note: null });
    await cancelPayment(shop.context, wrong, "Typed wrong");

    const { current } = await getRegister(shop.context);
    // 1,000 + (250 - 50 change) - 50 tea
    expect(current).toMatchObject({ expectedCash: rupees(1150), billCount: 1, billTotal: rupees(300) });

    await closeRegister(shop.context, shiftId, { countedCash: rupees(1140), note: null });
    await expect(cancelSale(shop.context, id, null)).rejects.toEqual(code("drawer_closed"));
    await expect(cancelPayment(shop.context, expenseId, null)).rejects.toEqual(code("drawer_closed"));
    const closed = (await getRegister(shop.context)).past.find((shift) => shift.id === shiftId)!;
    expect(closed.countedCash! - closed.expectedCash).toBe(rupees(-10));
  });
});

test("moving stock to another branch changes both, and the total cost stays the same", async () => {
  const { id: saddar } = await addBranch(shop.context, { name: "Saddar", address: null, phone: null });
  const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(10, 500) });
  const move = (pieces: number) =>
    makeTransfer(shop.context, { id: uuidv7(), toBranchId: saddar, note: null, lines: [{ itemId: soap, quantity: pieces * one }] });
  await move(4);
  expect([await stock(soap), await stock(soap, saddar), await valueOf(soap)]).toEqual([6, 4, 500]);
  await expect(move(7)).rejects.toEqual(code("not_enough_stock"));
});

test("a shop that does not sell below zero is stopped, even across two lines", async () => {
  const strict = { ...shop.context, business: { ...shop.context.business, allowNegativeStock: false } };
  const soap = await shop.addItem({ salePrice: rupees(100), opening: opening(3, 150) });
  const line = { itemId: soap, quantity: 2 * one, unitPrice: rupees(100) };
  await expect(sell([line, line], payCash(400), strict)).rejects.toEqual(code("not_enough_stock"));
  await sell([line], payCash(200), strict);
});

test("half a soap is refused, half a kilo is fine", async () => {
  const soap = await shop.addItem({ salePrice: rupees(100) });
  const rice = await shop.addItem({ salePrice: rupees(320), unit: "kg" });
  await expect(sell([{ itemId: soap, quantity: 500, unitPrice: rupees(100) }], payCash(50))).rejects.toEqual(code("invalid"));
  expect(await sell([{ itemId: rice, quantity: 500, unitPrice: rupees(320) }], payCash(160))).toMatchObject({ grandTotal: rupees(160) });
});

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}
