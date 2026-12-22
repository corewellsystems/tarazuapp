import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { uuidv7 } from "uuidv7";
import { saveParty } from "@/server/services/parties";
import { addMoneyEntry } from "@/server/services/payments";
import { makePurchase } from "@/server/services/purchases";
import { getHome, getProfitAndLoss, listReports, reports, runReport, type ReportKey } from "@/server/services/reports";
import { returnSale } from "@/server/services/returns";
import { cancelSale, getSale, makeSale, saleInput } from "@/server/services/sales";
import { adjustStock } from "@/server/services/stock";
import { today } from "@/shared/dates";
import { one, openTestShop, rupees, type TestShop } from "./shop";

let shop: TestShop;
const days = { from: today(), to: today() };
const total = async (key: ReportKey, column: string) => {
  const report = await runReport(shop.context, key, days, "this");
  return report.rows.reduce((sum, row) => sum + Number(row[column] ?? 0), 0) / 100;
};

/**
 * A small day, worked out by hand:
 *   Sold 5 soap at 100 and 2 rice at 320, tax 18% on soap, bill discount 40.
 *   Sold 1 soap on udhaar. One soap came back. One bill was cancelled.
 *   Bought 10 soap at 60 with 50 freight. Two soap were damaged. Paid 200 for tea.
 */
beforeAll(async () => {
  shop = await openTestShop();
  const { context, cash } = shop;
  const soap = await shop.addItem({ name: "Soap", category: "Soap", salePrice: rupees(100), taxRate: 1800, opening: { quantity: 10 * one, cost: rupees(500) } });
  const rice = await shop.addItem({ name: "Rice", category: "Grocery", unit: "kg", salePrice: rupees(320), opening: { quantity: 20 * one, cost: rupees(5000) } });
  const ahmed = uuidv7();
  await saveParty(context, {
    id: ahmed, name: "Ahmed", phone: null, address: null, area: null, isCustomer: true, isSupplier: false,
    openingAmount: 0, openingSide: "they_owe", creditLimit: null, creditDays: null, priceListId: null, active: true,
  });

  const sell = (lines: [string, number, number][], more: object) =>
    makeSale(context, saleInput.parse({ id: uuidv7(), lines: lines.map(([itemId, quantity, price]) => ({ itemId, packId: null, quantity: quantity * one, unitPrice: rupees(price) })), ...more }));
  const pay = (amount: number) => ({ payments: [{ methodId: cash, amount: rupees(amount) }] });

  const first = await sell([[soap, 5, 100], [rice, 2, 320]], { ...pay(2000), discount: { kind: "amount", amount: rupees(40) } });
  await sell([[soap, 1, 100]], { partyId: ahmed });
  const wrong = await sell([[rice, 1, 320]], pay(320));
  await cancelSale(context, wrong.id, "Wrong item");

  const line = (await getSale(context, first.id)).lines.find((one) => one.name === "Soap")!;
  const back = Math.round(line.total / 5 / 100) * 100;
  await returnSale(context, { id: uuidv7(), saleId: first.id, lines: [{ saleItemId: line.id, quantity: one, backInStock: true }], refunds: [{ methodId: cash, amount: back }], reason: "Wrong colour" });

  await makePurchase(context, {
    id: uuidv7(), partyId: null, supplierBill: null, discount: null, charges: rupees(50), payments: [{ methodId: cash, amount: rupees(650) }], dueOn: null, note: null, replacesId: null,
    lines: [{ itemId: soap, packId: null, quantity: 10 * one, unitPrice: rupees(60) }],
  });
  await adjustStock(context, { id: uuidv7(), itemId: soap, reason: "damaged", quantity: 2 * one, unitCost: null, note: null });
  await addMoneyEntry(context, { id: uuidv7(), kind: "expense", methodId: cash, amount: rupees(200), category: "Tea and food", note: null });
});
afterAll(() => shop?.close());

test.each(Object.keys(reports) as ReportKey[])("the %s report runs, and its rows have every column", async (key) => {
  for (const branch of ["this", "all"] as const) {
    const report = await runReport(shop.context, key, days, branch);
    for (const row of report.rows) {
      for (const column of report.columns) expect(row, `${key}.${column.key}`).toHaveProperty(column.key);
    }
  }
});

describe("reports agree with each other", () => {
  test("every way of splitting sales gives the same total", async () => {
    const splits: ReportKey[] = ["daily", "sales_by_item", "sales_by_customer", "sales_by_category", "sales_by_staff", "branches"];
    const sales = await Promise.all(splits.map((key) => total(key, "sales")));
    const profits = await Promise.all(splits.map((key) => total(key, "profit")));
    expect(new Set(sales).size).toBe(1);
    expect(new Set(profits).size).toBe(1);
  });

  test("the day matches a hand calculation", async () => {
    // First bill: 500 + 640 - 40 = 1,100. Discount shares: soap 17.54, rice 22.46.
    // Soap is then 482.46 for 5, less one returned (96.49) = 385.97. Plus Ahmed's 100.
    expect(await total("daily", "sales")).toBeCloseTo(385.97 + 617.54 + 100, 1);
    // 5 soap went out at 50 each, and 2 rice at 250 each.
    expect(await total("daily", "cost")).toBe(750);
    expect(await total("daily", "expenses")).toBe(200);
    // 2 damaged soap came from the old stock at 50 each.
    expect(await total("stock_losses", "cost")).toBe(100);
  });

  test("profit and loss uses the same numbers", async () => {
    const result = await getProfitAndLoss(shop.context, days, "this");
    expect(result.cost / 100).toBe(await total("daily", "cost"));
    expect(result.expenses).toEqual([{ name: "Tea and food", amount: rupees(200) }]);
    expect(result.stockLosses).toBe(rupees(100));
    expect(result.netProfit).toBe(result.grossProfit + result.otherIncome - result.totalExpenses);
    // Sales here also have the rounding, which is less than a rupee for each bill.
    expect(Math.abs(result.sales / 100 - (await total("daily", "sales")))).toBeLessThan(2);
  });

  test("stock is worth what was paid for it, less what was used", async () => {
    // Soap: 500 + 650 - 250 sold - 100 damaged. Rice: 5,000 - 500.
    expect(await total("stock_value", "value")).toBe(800 + 4500);
  });

  test("the home page shows the same sales, and what is owed", async () => {
    const home = await getHome(shop.context, today());
    const tax = await total("tax", "tax");
    expect(home.today.sales / 100).toBeCloseTo((await total("daily", "sales")) + tax, 1);
    expect([home.today.bills, home.toReceive, home.week.length]).toEqual([2, rupees(118), 14]);
    expect(home.week.at(-1)).toEqual({ day: today(), sales: home.today.sales });
  });
});

describe("who can see what", () => {
  test("the Basic plan has 10 reports open, with profit and loss", () => {
    const basic = { ...shop.context, plan: "basic" as const };
    expect(listReports(basic).filter((report) => !report.isLocked)).toHaveLength(9);
    expect(() => runReport(basic, "sales_by_staff", days, "this")).toThrow(expect.objectContaining({ code: "plan_locked" }));
  });

  test("a cashier sees no reports, and no profit on the home page", async () => {
    const cashier = await shop.asCashier();
    expect(() => listReports(cashier)).toThrow(expect.objectContaining({ code: "not_allowed" }));
    const home = await getHome(cashier, today());
    expect([home.today.profit, home.cashInHand]).toEqual([null, null]);
  });

  test("a made-up report name is refused", () => {
    for (const name of ["nothing", "constructor", "__proto__"]) {
      expect(() => runReport(shop.context, name, days, "this")).toThrow(expect.objectContaining({ code: "not_found" }));
    }
  });
});
