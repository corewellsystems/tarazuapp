import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { uuidv7 } from "uuidv7";
import { inBusiness } from "@/server/auth/context";
import { rowsOf } from "@/server/db/with-business";
import { addCustomAccount, cancelJournal, getBalanceSheet, getCashFlow, getIncomeAccounts, getTrialBalance, journalInput, listJournal, writeJournal } from "@/server/services/accounts";
import { addAsset, assetInput, disposeAsset, disposeInput, listAssets } from "@/server/services/assets";
import { cancelBooking, closeLoad, deliverBooking, deliveryInput, getLoad, listLoads, listOpenBookings, makeLoad, takeBooking } from "@/server/services/distribution";
import { getSale, makeSale, cancelSale, saleInput } from "@/server/services/sales";
import { partyInput, saveParty } from "@/server/services/parties";
import { addKhataPayment, addMoneyEntry, listMethodBalances } from "@/server/services/payments";
import { cancelPayslip, getPayroll, getPayslip, giveAdvance, makePayslip, payslipInput, paySalary, saveAttendance, saveEmployee } from "@/server/services/payroll";
import { getPurchase, makePurchase, returnPurchase } from "@/server/services/purchases";
import { getProfitAndLoss } from "@/server/services/reports";
import { returnSale } from "@/server/services/returns";
import { adjustStock } from "@/server/services/stock";
import { countNewOrders, customerOrders, listOrders, moveOrder, openStore, orderByLink, orderInput, placeOrder, saveStore, setOnlineItem, storeInput, storePictureKey } from "@/server/services/store";
import { customerFromPass, customerLoginInput, newCustomerPassword, openCustomer } from "@/server/services/store-customers";
import { addDays, addMonths, monthOf, today } from "@/shared/dates";
import { sql } from "drizzle-orm";
import { one, openTestShop, rupees, type TestShop } from "./shop";

let shop: TestShop;
let soap = "";
let rice = "";
let ali = "";
let bilal = "";
const worker = uuidv7();
const days = { from: monthOf(today()), to: today() };
const code = (value: string) => expect.objectContaining({ code: value });

const customer = async (name: string, more: object = {}) => {
  const id = uuidv7();
  await saveParty(shop.context, partyInput.parse({ id, name, phone: null, address: null, area: null, isCustomer: true, isSupplier: false, openingAmount: null, creditLimit: null, creditDays: null, ...more }));
  return id;
};
const stockOf = (itemId: string) =>
  inBusiness(shop.context, async (tx) => (await rowsOf<{ quantity: number }>(tx, sql`select quantity from stock_on_hand where item_id = ${itemId}`))[0]!.quantity / one);

beforeAll(async () => {
  shop = await openTestShop();
  soap = await shop.addItem({ name: "Soap", salePrice: rupees(100), taxRate: 1800, opening: { quantity: 50 * one, cost: rupees(2500) } });
  rice = await shop.addItem({ name: "Rice", unit: "kg", salePrice: rupees(320), opening: { quantity: 40 * one, cost: rupees(10000) } });
  ali = await customer("Ali Store", { area: "Saddar", openingAmount: rupees(700) });
  bilal = await customer("Bilal Traders", { isSupplier: true, isCustomer: false, openingAmount: rupees(300), openingSide: "we_owe" });
  await saveEmployee(shop.context, { id: worker, name: "Imran", phone: null, job: "Salesman", monthlySalary: rupees(31000), joinedOn: addMonths(today(), -3), leftOn: null });
});
afterAll(() => shop?.close());

describe("salaries", () => {
  const month = monthOf(today());
  const slip = (id: string, more: object = {}) => payslipInput.parse({ id, month, extra: null, otherDeduction: null, advanceRecovered: null, note: null, ...more });

  test("absence, an advance and a payment add up, and nothing can go over", async () => {
    const { context, cash } = shop;
    // Days before the month started are not counted.
    await saveAttendance(context, { day: addDays(month, -1), people: [{ employeeId: worker, status: "absent" }] });
    await saveAttendance(context, { day: month, people: [{ employeeId: worker, status: "present" }] });
    await saveAttendance(context, { day: month, people: [{ employeeId: worker, status: "half" }] });
    await giveAdvance(context, worker, { id: uuidv7(), direction: "out", methodId: cash, amount: rupees(5000), note: null });

    await expect(makePayslip(context, worker, slip(uuidv7(), { advanceRecovered: rupees(5001) }))).rejects.toEqual(code("advance_too_much"));
    await expect(makePayslip(context, worker, slip(uuidv7(), { otherDeduction: rupees(32000) }))).rejects.toEqual(code("deductions_too_much"));

    const id = uuidv7();
    const made = await makePayslip(context, worker, slip(id, { extra: rupees(1000), advanceRecovered: rupees(2000) }));
    const daysIn = Number(addDays(addMonths(month, 1), -1).slice(8));
    const halfDay = Math.round(rupees(31000) / (daysIn * 2));
    expect(made.net).toBe(rupees(31000) - halfDay + rupees(1000) - rupees(2000));
    await expect(makePayslip(context, worker, slip(uuidv7()))).rejects.toBeTruthy();

    await paySalary(context, id, { id: uuidv7(), methodId: cash, amount: rupees(20000) });
    await expect(paySalary(context, id, { id: uuidv7(), methodId: cash, amount: made.net })).rejects.toEqual(code("salary_too_much"));
    await expect(cancelPayslip(context, id, null)).rejects.toEqual(code("salary_already_paid"));
    expect((await getPayslip(context, id)).paid).toBe(rupees(20000));
    const [row] = await getPayroll(context, today());
    expect(row).toMatchObject({ name: "Imran", advance: rupees(3000), payslip: { net: made.net, paid: rupees(20000) } });
    expect(row!.days).toEqual([{ day: month, status: "half" }]);
  });

  test("a cashier cannot see salaries", async () => {
    const cashier = await shop.asCashier();
    expect(() => getPayroll(cashier, today())).toThrow();
  });
});

describe("assets", () => {
  test("a fridge loses value each month, and selling it shows the gain", async () => {
    const { context, cash } = shop;
    const id = uuidv7();
    await addAsset(context, assetInput.parse({ id, name: "Fridge", boughtOn: addMonths(today(), -12), cost: rupees(120000), scrapValue: null, lifeYears: 5, methodId: null }));
    const bought = await addAsset(context, assetInput.parse({ id: uuidv7(), name: "Shelf", boughtOn: today(), cost: rupees(8000), scrapValue: null, lifeYears: 4, methodId: cash }));
    const fridge = (await listAssets(context)).find((one) => one.id === id)!;
    const months = Number(today().slice(8)) >= 1 ? 12 : 11;
    expect(fridge.value).toBe(rupees(120000 - 2000 * months));
    expect((await listAssets(context)).find((one) => one.id === bought.id)!.value).toBe(rupees(8000));

    await disposeAsset(context, id, disposeInput.parse({ disposedOn: today(), amount: rupees(100000), methodId: cash }));
    expect((await getProfitAndLoss(context, days, "this")).assetGain).toBe(rupees(4000));
    expect((await listAssets(context)).find((one) => one.id === id)!.value).toBe(0);
  });
});

describe("delivery", () => {
  test("orders go on one load, become bills, and what was not delivered waits", async () => {
    const { context, cash } = shop;
    const book = async (partyId: string, quantity: number) => {
      const id = uuidv7();
      await takeBooking(context, { id, bookerId: worker, partyId, deliverOn: today(), note: null, lines: [{ itemId: rice, packId: null, quantity: quantity * one, unitPrice: rupees(300) }] });
      return id;
    };
    const before = await stockOf(rice);
    const [first, second, third] = [await book(ali, 10), await book(bilal, 4), await book(ali, 1)];
    expect(await listOpenBookings(context)).toHaveLength(3);
    expect(await stockOf(rice)).toBe(before);

    const load = uuidv7();
    await makeLoad(context, { id: load, salesmanId: worker, vehicle: "KHI-123", day: today(), note: null, bookingIds: [first, second] });
    await expect(makeLoad(context, { id: uuidv7(), salesmanId: worker, vehicle: null, day: today(), note: null, bookingIds: [second, third] })).rejects.toEqual(code("booking_taken"));
    await expect(cancelBooking(context, first, null)).rejects.toEqual(code("booking_taken"));
    expect((await getLoad(context, load)).items).toEqual([{ name: "Rice", unit: "kg", baseQuantity: 14 * one, parts: [{ pack: null, quantity: 14 * one }] }]);

    // The shop took 8 of 10 and paid 1,000.
    const delivery = deliveryInput.parse({ saleId: uuidv7(), lines: [{ itemId: rice, packId: null, quantity: 8 * one, unitPrice: rupees(300) }], payments: [{ methodId: cash, amount: rupees(1000) }] });
    const made = await deliverBooking(context, first, delivery);
    expect(await deliverBooking(context, first, { ...delivery, saleId: uuidv7() })).toEqual({ id: made.id });
    expect(await stockOf(rice)).toBe(before - 8);
    expect((await getSale(context, made.id)).grandTotal).toBe(rupees(2400));

    await closeLoad(context, load);
    expect((await listOpenBookings(context)).map((one) => one.id).sort()).toEqual([second, third].sort());
    expect((await listLoads(context))[0]).toMatchObject({ orders: 1, delivered: 1 });

    // A cancelled delivery can go out again.
    await cancelSale(context, made.id, "Wrong shop");
    expect((await listOpenBookings(context)).map((one) => one.id)).toContain(first);
    await cancelBooking(context, third, "Not needed");
    expect((await listOpenBookings(context)).map((one) => one.id)).not.toContain(third);
  });
});

describe("online store", () => {
  const slug = `test-${uuidv7().slice(-12)}`;
  const settings = (more: object = {}) =>
    storeInput.parse({ slug, name: "Test Store", tagline: null, about: null, logoKey: null, bannerKey: null, colour: "#14683c", whatsapp: "03001234567", deliveryFee: rupees(150), freeDeliveryFrom: rupees(1000), minimumOrder: rupees(200), isOpen: true, ...more });
  const order = (lines: { itemId: string; quantity: number }[], more: object = {}) =>
    orderInput.parse({ id: uuidv7(), customerName: "Sana", phone: "0321 7654321", city: "Karachi", address: "House 5, Street 2", note: null, lines, botToken: "XXXX.DUMMY.TOKEN.XXXX", ...more });
  const ip = `test-${uuidv7()}`;

  test("a visitor sees only online items, and no private numbers", async () => {
    const { context } = shop;
    expect(await openStore(slug)).toBeNull();
    await saveStore(context, settings());
    await setOnlineItem(context, soap, { showOnline: true, onlineText: "Good soap" });
    const store = (await openStore(slug))!;
    expect(store.items.map((item) => item.name)).toEqual(["Soap"]);
    expect(JSON.stringify(store)).not.toContain(context.business.id);
    expect(Object.keys(store.items[0]!).sort()).toEqual(["available", "category", "hasPicture", "id", "name", "nameUr", "price", "taxRate", "text", "unit"]);
    expect(await storePictureKey(slug, rice)).toBeNull();

    await saveStore(context, settings({ isOpen: false }));
    expect(await openStore(slug)).toBeNull();
    await saveStore(context, settings());
    expect(() => saveStore(context, settings({ logoKey: `${uuidv7()}/stolen.png` }))).toThrow();
  });

  test("the server sets the prices, and refuses what is not for sale or not in stock", async () => {
    await expect(placeOrder(slug, ip, order([{ itemId: rice, quantity: one }]))).rejects.toEqual(code("not_found"));
    await expect(placeOrder(slug, ip, order([{ itemId: soap, quantity: 5000 * one }]))).rejects.toEqual(code("not_enough_stock"));
    await expect(placeOrder(slug, ip, order([{ itemId: soap, quantity: one }]))).rejects.toEqual(code("order_too_small"));
    await expect(placeOrder(slug, ip, order([{ itemId: soap, quantity: 3 * one }], { website: "http://spam" }))).rejects.toEqual(code("bot_check"));
  });

  test("an order becomes a bill only when it is delivered", async () => {
    const { context, cash } = shop;
    const before = await stockOf(soap);
    const placed = order([{ itemId: soap, quantity: 3 * one }]);
    const first = await placeOrder(slug, ip, placed);
    expect(await placeOrder(slug, ip, placed)).toEqual(first);
    await placeOrder(slug, ip, order([{ itemId: soap, quantity: 10 * one }]));
    const orders = await listOrders(context);
    expect(orders.map((one) => one.deliveryFee)).toEqual([0, rupees(150)]);
    expect(await stockOf(soap)).toBe(before);

    const mine = orders.find((one) => one.id === placed.id)!;
    expect(mine).toMatchObject({ status: "new", phone: "03217654321", itemsTotal: rupees(300) });
    await moveOrder(context, mine.id, { to: "confirmed" });
    await moveOrder(context, mine.id, { to: "sent" });
    const done = await moveOrder(context, mine.id, { to: "delivered", payments: [{ methodId: cash, amount: rupees(504) }] });
    await expect(moveOrder(context, mine.id, { to: "cancelled", reason: null })).rejects.toEqual(code("order_finished"));
    expect(await stockOf(soap)).toBe(before - 3);
    const bill = await getSale(context, done.saleId!);
    // 3 x 100, 18% tax and 150 delivery.
    expect(bill.grandTotal).toBe(rupees(504));
    expect(bill.party?.name).toBe("Sana");
  });

  test("a customer signs in with a mobile number, and sees only their own orders", async () => {
    const { context } = shop;
    const phone = "0333 9998887";
    const login = (more: object = {}) => customerLoginInput.parse({ kind: "existing", phone, password: "secret1", botToken: "XXXX.DUMMY.TOKEN.XXXX", ...more });
    const newBefore = await countNewOrders(context);
    const guest = order([{ itemId: soap, quantity: 3 * one }], { phone });
    const others = order([{ itemId: soap, quantity: 3 * one }]);
    await placeOrder(slug, `test-${uuidv7()}`, guest);
    await placeOrder(slug, `test-${uuidv7()}`, others);
    expect(await countNewOrders(context)).toBe(newBefore + 2);

    // An order's link shows where it is, and nothing about the person.
    const byLink = (await orderByLink(slug, guest.id))!;
    expect(byLink).toMatchObject({ status: "new" });
    expect(JSON.stringify(byLink)).not.toMatch(/Sana|House 5|03339998887/);
    expect(await orderByLink(slug, uuidv7())).toBeNull();
    expect(await orderByLink("no-such-shop", guest.id)).toBeNull();

    const pass = await openCustomer(slug, ip, login({ kind: "new", name: "Sana", orderId: guest.id }));
    const customer = (await customerFromPass(slug, pass))!;
    expect(customer).toMatchObject({ name: "Sana", phone: "03339998887" });
    expect(customer).not.toHaveProperty("password");
    expect((await customerOrders(slug, customer.id)).map((one) => one.id)).toEqual([guest.id]);

    // Another person's order cannot be taken by knowing its link.
    await openCustomer(slug, ip, login({ orderId: others.id }));
    expect(await customerOrders(slug, customer.id)).toHaveLength(1);

    await placeOrder(slug, `test-${uuidv7()}`, order([{ itemId: soap, quantity: 3 * one }], { phone, address: "New house 9" }), customer.id);
    expect(await customerOrders(slug, customer.id)).toHaveLength(2);
    expect(await customerFromPass(slug, pass)).toMatchObject({ address: "New house 9", city: "Karachi" });

    await expect(openCustomer(slug, ip, login({ kind: "new", name: "Thief", password: "another" }))).rejects.toEqual(code("phone_used"));
    await expect(openCustomer(slug, ip, login({ password: "wrong-one" }))).rejects.toEqual(code("wrong_customer_login"));
    const [person, endsAt, signature] = pass.split(".");
    expect(await customerFromPass(slug, [uuidv7(), endsAt, signature].join("."))).toBeNull();
    expect(await customerFromPass(slug, [person, Number(endsAt) + 1, signature].join("."))).toBeNull();
    expect(await customerFromPass(slug, "nonsense")).toBeNull();

    // A new password from the shop signs out every device.
    const fresh = await newCustomerPassword(context, { phone: "03339998887" });
    expect(await customerFromPass(slug, pass)).toBeNull();
    await expect(openCustomer(slug, ip, login())).rejects.toEqual(code("wrong_customer_login"));
    expect(await openCustomer(slug, ip, login({ password: fresh.password }))).toBeTruthy();
    await expect(newCustomerPassword(context, { phone: "03000000000" })).rejects.toEqual(code("no_customer_login"));
    const cashier = await shop.asCashier();
    await expect(newCustomerPassword(cashier, { phone: "03339998887" })).rejects.toEqual(code("not_allowed"));
  });

  test("one address cannot flood the shop with orders", async () => {
    const busy = `test-${uuidv7()}`;
    const results = await Promise.allSettled(Array.from({ length: 12 }, () => placeOrder(slug, busy, order([{ itemId: rice, quantity: one }]))));
    const codes = results.map((one) => (one.status === "rejected" ? (one.reason as { code: string }).code : "saved"));
    expect(codes.filter((one) => one === "too_many")).toHaveLength(4);
  });
});

describe("full accounts", () => {
  beforeAll(async () => {
    const { context, cash, wallet } = shop;
    // A bit of everything, on top of what the tests above did.
    const id = uuidv7();
    await makeSale(context, saleInput.parse({ id, partyId: ali, discount: { kind: "amount", amount: rupees(37) }, charges: rupees(50), payments: [{ methodId: cash, amount: rupees(333) }], lines: [{ itemId: soap, packId: null, quantity: 7 * one, unitPrice: rupees(99) }, { itemId: rice, packId: null, quantity: 1750, unitPrice: rupees(320) }] }));
    const line = (await getSale(context, id)).lines.find((one) => one.name === "Soap")!;
    await returnSale(context, { id: uuidv7(), saleId: id, lines: [{ saleItemId: line.id, quantity: 2 * one, backInStock: false }], refunds: [], reason: null });
    const purchase = uuidv7();
    await makePurchase(context, { id: purchase, partyId: bilal, supplierBill: null, discount: { kind: "percent", rate: 250 }, charges: rupees(111), payments: [{ methodId: wallet, amount: rupees(100) }], dueOn: null, note: null, replacesId: null, lines: [{ itemId: soap, packId: null, quantity: 9 * one, unitPrice: rupees(53) }, { itemId: rice, packId: null, quantity: 7 * one, unitPrice: rupees(251) }] });
    const bought = (await getPurchase(context, purchase)).lines[0]!;
    await returnPurchase(context, { id: uuidv7(), purchaseId: purchase, lines: [{ purchaseItemId: bought.id, quantity: 2 * one }], refunds: [], reason: null });
    await adjustStock(context, { id: uuidv7(), itemId: rice, reason: "damaged", quantity: one, unitCost: null, note: null });
    await addMoneyEntry(context, { id: uuidv7(), kind: "expense", methodId: cash, amount: rupees(450), category: "Electricity", note: null });
    await addMoneyEntry(context, { id: uuidv7(), kind: "income", methodId: cash, amount: rupees(90), category: "Empty boxes", note: null });
    await addMoneyEntry(context, { id: uuidv7(), kind: "owner_in", methodId: cash, amount: rupees(50000), category: null, note: null });
    await addKhataPayment(context, { id: uuidv7(), partyId: ali, direction: "in", methodId: wallet, amount: rupees(200), note: null });
  });

  const checkAll = async () => {
    const { context } = shop;
    const trial = await getTrialBalance(context, today());
    expect(trial.reduce((sum, row) => sum + row.balance, 0)).toBe(0);

    const sheet = await getBalanceSheet(context, today());
    expect(sheet.totalAssets).toBe(sheet.totalLiabilities + sheet.totalEquity);

    // Every account agrees with the daily screen that shows the same thing.
    const balanceOf = (account: string) => trial.find((row) => row.account === account)?.balance ?? 0;
    for (const method of await listMethodBalances(context)) expect(balanceOf(`money:${method.id}`)).toBe(method.balance);
    const [daily] = await inBusiness(context, (tx) =>
      rowsOf<{ parties: number; stock: number; advances: number }>(
        tx,
        sql`select (select coalesce(sum(balance), 0)::bigint from party_balances) as parties, (select coalesce(sum(value), 0)::bigint from stock_values) as stock,
              (select coalesce(sum(balance), 0)::bigint from staff_advances) as advances`,
      ),
    );
    expect(balanceOf("parties")).toBe(daily!.parties);
    expect(balanceOf("stock")).toBe(daily!.stock);
    expect(balanceOf("staff_advances")).toBe(daily!.advances);

    const profit = await getProfitAndLoss(context, days, "all");
    const accounts = await getIncomeAccounts(context, days);
    expect(-accounts.reduce((sum, row) => sum + row.balance, 0)).toBe(profit.netProfit);

    const flow = await getCashFlow(context, days);
    expect(flow.closing).toBe((await listMethodBalances(context)).reduce((sum, method) => sum + method.balance, 0));
    return sheet;
  };

  test("both sides are equal, and agree with stock, khata, cash and profit", async () => {
    await checkAll();
  });

  test("a loan in the bank shows in the accounts and in the cash book", async () => {
    const { context, wallet } = shop;
    const loan = await addCustomAccount(context, { name: "Loan from brother", type: "liability" });
    const lines = [
      { account: `money:${wallet}`, debit: rupees(25000), credit: 0 },
      { account: `custom:${loan.id}`, debit: 0, credit: rupees(25000) },
    ];
    const entry = (more: object) => journalInput.safeParse({ id: uuidv7(), day: today(), note: "Loan", lines, ...more });
    expect(entry({ lines: [lines[0], { ...lines[1], credit: rupees(24999) }] }).success).toBe(false);
    expect(entry({ lines: [lines[0], { ...lines[1], debit: 1 }] }).success).toBe(false);
    await expect(writeJournal(context, entry({ lines: [{ ...lines[0], account: "stock" }, lines[1]] }).data!)).rejects.toEqual(code("invalid"));

    const before = await checkAll();
    const saved = await writeJournal(context, entry({}).data!);
    const after = await checkAll();
    expect(after.totalLiabilities - before.totalLiabilities).toBe(rupees(25000));
    expect((await listJournal(context))[0]!.lines.map((line) => line.name)).toEqual(["JazzCash", "Loan from brother"]);

    await cancelJournal(context, saved.id, null);
    expect((await checkAll()).totalAssets).toBe(before.totalAssets);
  });
});
