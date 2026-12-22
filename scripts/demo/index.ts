/**
 * `pnpm demo` deletes the demo shops and makes them again, up to this minute.
 * `pnpm demo --remove` only deletes them. `pnpm live demo` does it on the real site.
 *
 * The logins are listed in docs/DEMO.md.
 */
import { eq } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { auth } from "@/server/auth/auth";
import { inBusiness, loadContext } from "@/server/auth/context";
import { pool, poolFor } from "@/server/db/client";
import { isLocalTest } from "@/server/local-test";
import { attendance, categories, items, moneyCategories, parties, payments } from "@/server/db/schema";
import { addCustomAccount, writeJournal } from "@/server/services/accounts";
import { addAsset, assetInput } from "@/server/services/assets";
import { addBranch, createBusiness, updateBusiness } from "@/server/services/business";
import { makeLoad, takeBooking } from "@/server/services/distribution";
import { addPriceList, saveItem, setListPrices } from "@/server/services/items";
import { listMethods } from "@/server/services/payments";
import { makePayslip, payslipInput, saveEmployee } from "@/server/services/payroll";
import { addStaff } from "@/server/services/staff";
import { orderInput, placeOrder, saveStore, setOnlineItem, storeInput } from "@/server/services/store";
import { checkDigit } from "@/shared/barcode";
import { addDays, addMonths, monthOf, startOf, today } from "@/shared/dates";
import type { Plan } from "@/shared/plans";
import { removeShops } from "../remove-shops";
import { cosmetics, customers, groceries, suppliers } from "./goods";
import { writeHistory, type DemoItem } from "./history";

const password = process.env.DEMO_PASSWORD!;
if (!password) throw new Error("DEMO_PASSWORD is missing");
const admin = poolFor(process.env.DATABASE_ADMIN_URL);
const rupees = (amount: number) => Math.round(amount * 100);
const one = 1000;

/** Numbers that start with 2 are for a shop's own use, so they match no real product. */
function barcodeFor(index: number): string {
  const first = `20000000${1001 + index}`;
  return first + checkDigit(first);
}

async function removeDemo() {
  const { rows } = await admin.query<{ id: string }>(
    "select m.business_id as id from memberships m join auth.users u on u.id = m.user_id where m.role = 'owner' and u.email like '%@demo.test'",
  );
  const ids = rows.map((row) => row.id);
  const people = await admin.query<{ id: string }>("select user_id as id from memberships where business_id = any ($1)", [ids]);
  await removeShops(admin, ids);
  await admin.query("delete from auth.users where email like '%@demo.test' or id = any ($1)", [people.rows.map((row) => row.id)]);
}

async function makeLogin(name: string, email: string): Promise<{ id: string; name: string; email: string }> {
  const login = await auth.$context;
  const person = await login.internalAdapter.createUser({ name, email, emailVerified: true }, { method: "admin" });
  await login.internalAdapter.linkAccount({ userId: person.id, accountId: person.id, providerId: "credential", password: await login.password.hash(password) });
  return { id: person.id, name, email };
}

type ShopPlan = {
  email: string;
  owner: string;
  name: string;
  nameUr: string;
  kind: "kiryana" | "cosmetics";
  address: string;
  plan: Plan;
  /** Days until the plan ends. Less than zero has already ended. */
  planDays: number;
  days: number;
  bills: number[];
  branches?: { name: string; address: string }[];
  staff?: { name: string; username: string; role: "manager" | "cashier"; branch: number }[];
  rent: number;
  power: number;
  ownerTakes: number;
};

async function makeShop(plan: ShopPlan) {
  console.log(plan.name);
  const owner = await makeLogin(plan.owner, plan.email);
  await createBusiness(owner.id, { name: plan.name, kind: plan.kind, phone: "03001234567", city: "Karachi" });
  let context = (await loadContext(owner))!;
  const businessId = context.business.id;
  await admin.query("delete from subscriptions where business_id = $1", [businessId]);
  const setPlan = (days: number) =>
    admin.query("insert into subscriptions (id, business_id, plan, kind, starts_at, ends_at) values ($1, $2, $3, 'paid', now() - interval '200 days', now() + $4 * interval '1 day')", [
      uuidv7(), businessId, plan.plan, days,
    ]);
  await setPlan(300);
  context = (await loadContext(owner))!;

  await updateBusiness(context, {
    name: plan.name, nameUr: plan.nameUr, kind: plan.kind, phone: "03001234567", city: "Karachi", address: plan.address, taxNumber: null,
    allowNegativeStock: true, roundTo: 100, grouping: "thousand", receiptLanguage: "en", receiptSize: "80", receiptNote: "Thank you for shopping",
  });
  for (const branch of plan.branches ?? []) await addBranch(context, { ...branch, phone: "03001234567" });
  context = (await loadContext(owner))!;
  for (const person of plan.staff ?? []) {
    const branchIds = person.role === "cashier" ? [context.branches[person.branch]!.id] : null;
    await addStaff(context, { name: person.name, username: person.username, password, role: person.role, permissions: null, branchIds });
  }
  const { rows: people } = await admin.query<{ id: string; username: string }>("select u.id, u.username from memberships m join auth.users u on u.id = m.user_id where m.business_id = $1", [businessId]);

  const goods = plan.kind === "cosmetics" ? cosmetics : groceries;
  const supplierNames = plan.kind === "cosmetics" ? suppliers.cosmetics : suppliers.grocery;
  const own = { businessId };
  const categoryIds = new Map([...new Set(goods.map((good) => good[2]))].map((name) => [name, uuidv7()]));
  const demoItems: (DemoItem & { name: string })[] = goods.map(([name, , , unit, cost, price, demand, supplier, tax]) => ({
    id: uuidv7(), name, unit, cost: rupees(cost), price: rupees(price), demand, supplier, taxRate: (tax ?? 0) * 100,
  }));
  const supplierIds = supplierNames.map(() => uuidv7());
  const customerIds = customers.map(() => uuidv7());
  await inBusiness(context, async (tx) => {
    await tx.insert(categories).values([...categoryIds].map(([name, id]) => ({ ...own, id, name })));
    await tx.insert(items).values(
      goods.map(([name, nameUr, category, unit, , price, demand, , tax], index) => ({
        ...own, id: demoItems[index]!.id, name, nameUr, categoryId: categoryIds.get(category)!, unit, salePrice: rupees(price), taxRate: (tax ?? 0) * 100, lowStockAt: demand * 2 * one,
      })),
    );
    await tx.insert(parties).values([
      ...supplierNames.map((name, index) => ({ ...own, id: supplierIds[index]!, name, phone: `0213${4561200 + index}`, isCustomer: false, isSupplier: true, creditDays: 14 })),
      ...customers.map(([name, phone, area], index) => ({ ...own, id: customerIds[index]!, name, phone, area, address: `Shop ${index + 3}, Street ${index + 1}`, isCustomer: true, isSupplier: false, creditLimit: rupees(50000), creditDays: 15 })),
    ]);
  });
  // Barcodes go through the item form's own checks. A few items are enough to scan.
  for (const [index, item] of demoItems.slice(0, 12).entries()) {
    const [name, nameUr, category, unit, , price, demand, , tax] = goods[index]!;
    await saveItem(context, {
      id: item.id, name, nameUr, category, brand: null, parentId: null, variant: null, unit, salePrice: rupees(price), taxRate: (tax ?? 0) * 100, lowStockAt: demand * 2 * one,
      tracksStock: true, imageKey: null, active: true, barcodes: [barcodeFor(index)], packs: [], opening: null,
    });
  }

  const methods = await listMethods(context);
  const method = (name: string) => methods.find((one) => one.name === name)!.id;
  const spending = await inBusiness(context, (tx) => tx.select().from(moneyCategories));
  const expense = (name: string, amount: number) => ({ id: spending.find((one) => one.name === name)!.id, amount: rupees(amount) });
  await admin.query("update payment_methods set opening_balance = case name when 'Cash' then $2::bigint when 'Bank' then $3::bigint else 0 end where business_id = $1", [
    businessId, rupees(5000 * context.branches.length), rupees(600000),
  ]);
  // Everything was there from the first day.
  for (const table of ["businesses", "branches", "payment_methods", "parties", "items"]) {
    await admin.query(`update ${table} set created_at = $2 where ${table === "businesses" ? "id" : "business_id"} = $1`, [businessId, startOf(addDays(today(), -plan.days))]);
  }

  const contexts = await Promise.all(context.branches.map(async (branch) => (await loadContext(owner, { branchId: branch.id }))!));
  await writeHistory({
    branches: contexts.map((one, index) => {
      const sellers = (plan.staff ?? []).filter((person) => person.branch === index).map((person) => people.find((row) => row.username === `${person.username}.${context.business.code}`)!.id);
      return { context: one, billsPerDay: plan.bills[index]!, sellerIds: sellers.length ? sellers : [owner.id] };
    }),
    items: demoItems,
    suppliers: supplierIds,
    customers: customerIds,
    methods: { cash: method("Cash"), bank: method("Bank"), wallets: [method("Easypaisa"), method("JazzCash")], card: method("Card") },
    expenses: { rent: expense("Rent", plan.rent), power: expense("Electricity", plan.power), tea: expense("Tea and food", 0), transport: expense("Transport", 1500) },
    ownerTakes: rupees(plan.ownerTakes),
    days: plan.days,
  });

  if (plan.planDays < 0) {
    await admin.query("delete from subscriptions where business_id = $1", [businessId]);
    await setPlan(plan.planDays);
  }
  return { context, items: demoItems, customerIds, method };
}

/** The parts only the Pro plan has: salaries, assets, delivery, the store, price lists and a loan. */
async function addProParts({ context, items: goods, customerIds, method }: Awaited<ReturnType<typeof makeShop>>) {
  const find = (name: string) => goods.find((item) => item.name.startsWith(name))!;
  const month = monthOf(today());

  const workers = [
    { name: "Imran Khan", job: "Salesman", salary: 38000 },
    { name: "Faisal Ahmed", job: "Order booker", salary: 35000 },
    { name: "Shabana Bibi", job: "Cleaner", salary: 25000 },
  ].map((worker) => ({ ...worker, id: uuidv7() }));
  for (const { id, name, job, salary } of workers) {
    await saveEmployee(context, { id, name, job, phone: null, monthlySalary: rupees(salary), joinedOn: addMonths(month, -8), leftOn: null });
  }
  const days: { day: string; employeeId: string; status: "present" | "absent" | "half" | "leave" }[] = [];
  for (let day = addMonths(month, -3), index = 0; day <= today(); day = addDays(day, 1), index += 1) {
    workers.forEach((worker, at) => {
      const turn = (index * 3 + at * 11) % 41;
      days.push({ day, employeeId: worker.id, status: turn === 5 ? "absent" : turn === 17 ? "half" : turn === 29 ? "leave" : "present" });
    });
  }
  await inBusiness(context, (tx) => tx.insert(attendance).values(days.map((one) => ({ ...one, businessId: context.business.id }))));
  for (const back of [3, 2, 1]) {
    const slipMonth = addMonths(month, -back);
    for (const worker of workers) {
      const slip = await makePayslip(context, worker.id, payslipInput.parse({ id: uuidv7(), month: slipMonth, extra: null, otherDeduction: null, advanceRecovered: null, note: null }));
      // Last month's cleaner is still to be paid, so there is something to do.
      if (back === 1 && worker.job === "Cleaner") continue;
      await inBusiness(context, (tx) =>
        tx.insert(payments).values({
          id: uuidv7(), businessId: context.business.id, branchId: context.branch.id, methodId: method("Bank"), direction: "out", kind: "salary", amount: slip.net,
          paidAt: new Date(startOf(addDays(addMonths(slipMonth, 1), 2)).getTime() + 12 * 60 * 60 * 1000), employeeId: worker.id, payslipId: slip.id, createdBy: context.user.id,
        }),
      );
    }
  }
  await admin.query("update payslips set created_at = least(created_at, ((month + interval '1 month') at time zone 'Asia/Karachi')) where business_id = $1", [context.business.id]);

  for (const [name, months, cost, years] of [["Display fridge", 14, 185000, 8], ["Steel shelves", 26, 140000, 10], ["Delivery motorbike", 9, 165000, 6], ["Computer and printer", 5, 92000, 4]] as const) {
    await addAsset(context, assetInput.parse({ id: uuidv7(), name, boughtOn: addMonths(month, -months), cost: rupees(cost), scrapValue: rupees(cost / 10), lifeYears: years, methodId: null }));
  }

  const list = await addPriceList(context, { name: "Wholesale" });
  await setListPrices(context, list.id, { prices: goods.map((item) => ({ itemId: item.id, price: Math.round((item.cost + (item.price - item.cost) * 0.5) / 100) * 100 })) });
  await inBusiness(context, async (tx) => {
    for (const id of [customerIds[1]!, customerIds[8]!]) await tx.update(parties).set({ priceListId: list.id }).where(eq(parties.id, id));
  });

  const book = async (customer: number, lines: [string, number][]) => {
    const id = uuidv7();
    await takeBooking(context, {
      id, bookerId: workers[1]!.id, partyId: customerIds[customer]!, deliverOn: today(), note: null,
      lines: lines.map(([name, count]) => ({ itemId: find(name).id, packId: null, quantity: count * one, unitPrice: find(name).price })),
    });
    return id;
  };
  const loaded = [await book(8, [["Cola 1.5L", 12], ["Cream Biscuits", 24]]), await book(7, [["Cola 345ml", 24], ["Salted Chips", 24]])];
  await makeLoad(context, { id: uuidv7(), salesmanId: workers[0]!.id, vehicle: "KHI 2745", day: today(), note: null, bookingIds: loaded });
  await book(1, [["Basmati Rice", 20], ["Cooking Oil 5L", 4]]);
  await book(10, [["Fresh Milk", 12], ["Sugar", 25]]);

  await saveStore(context, storeInput.parse({
    slug: "demo-super-store", name: "Bismillah Super Store", tagline: "Daily groceries at your door in Gulshan and Johar", about: "Open every day from 9 am to 10:30 pm. Same-day delivery for orders before 6 pm.",
    logoKey: null, bannerKey: null, colour: "#14683c", whatsapp: "03001234567", deliveryFee: rupees(150), freeDeliveryFrom: rupees(3000), minimumOrder: rupees(500), isOpen: true,
  }));
  for (const item of goods) if (item.demand >= 6) await setOnlineItem(context, item.id, { showOnline: true, onlineText: null });
  const order = (customerName: string, phone: string, lines: [string, number][]) =>
    placeOrder("demo-super-store", "demo", orderInput.parse({
      id: uuidv7(), customerName, phone, city: "Karachi", address: "House 12, Block 5, Gulshan", note: null, botToken: "XXXX.DUMMY.TOKEN.XXXX",
      lines: lines.map(([name, count]) => ({ itemId: find(name).id, quantity: count * one })),
    }));
  await order("Ayesha Siddiqui", "03331112223", [["Basmati Rice", 5], ["Cooking Oil 1L", 2]]);
  await order("Hamza Iqbal", "03214445556", [["Eggs", 2], ["Bread", 2], ["Fresh Milk", 3]]);

  const loan = await addCustomAccount(context, { name: "Loan from brother", type: "liability" });
  await writeJournal(context, {
    id: uuidv7(), day: addDays(today(), -60), note: "Loan for the new branch",
    lines: [{ account: `money:${method("Bank")}`, debit: rupees(200000), credit: 0 }, { account: `custom:${loan.id}`, debit: 0, credit: rupees(200000) }],
  });
}

await removeDemo();
if (!process.argv.includes("--remove")) {
  await makeShop({
    email: "basic@demo.test", owner: "Yousuf Ali", name: "Madina Kiryana Store", nameUr: "مدینہ کریانہ اسٹور", kind: "kiryana", address: "Shop 4, Block 13, Gulshan",
    plan: "basic", planDays: 200, days: 92, bills: [24], rent: 28000, power: 9000, ownerTakes: 15000,
  });
  await makeShop({
    email: "mid@demo.test", owner: "Sadia Noor", name: "Noor Cosmetics", nameUr: "نور کاسمیٹکس", kind: "cosmetics", address: "Shop 21, Tariq Road",
    plan: "mid", planDays: 200, days: 92, bills: [8, 5], branches: [{ name: "Saddar", address: "Shop 7, Zainab Market" }],
    staff: [{ name: "Rabia Khan", username: "rabia", role: "cashier", branch: 1 }], rent: 160000, power: 32000, ownerTakes: 150000,
  });
  const pro = await makeShop({
    email: "pro@demo.test", owner: "Abdul Rehman", name: "Bismillah Super Store", nameUr: "بسم اللہ سپر اسٹور", kind: "kiryana", address: "Plot 9, Main University Road",
    plan: "pro", planDays: 300, days: 92, bills: [52, 30], branches: [{ name: "Johar", address: "Shop 2, Block 15, Gulistan-e-Johar" }],
    staff: [
      { name: "Kamran Aslam", username: "kamran", role: "manager", branch: 0 },
      { name: "Ali Hassan", username: "ali", role: "cashier", branch: 0 },
      { name: "Danish Qureshi", username: "danish", role: "cashier", branch: 1 },
    ],
    rent: 90000, power: 32000, ownerTakes: 45000,
  });
  await addProParts(pro);
  await makeShop({
    email: "ended@demo.test", owner: "Javed Akhtar", name: "Akhtar General Store", nameUr: "اختر جنرل اسٹور", kind: "kiryana", address: "Shop 11, Malir City",
    plan: "basic", planDays: -3, days: 30, bills: [12], rent: 18000, power: 6000, ownerTakes: 8000,
  });
  // On this PC everything can be tried. On the real site many people know this
  // password: it opens no admin panel, and nobody can change the shops' settings or logins.
  if (isLocalTest) {
    const corewell = await makeLogin("Corewell Admin", "admin@demo.test");
    await admin.query("update auth.users set is_platform_admin = true where id = $1", [corewell.id]);
  } else {
    await admin.query(
      "update businesses set is_demo = true where id in (select m.business_id from memberships m join auth.users u on u.id = m.user_id where m.role = 'owner' and u.email like '%@demo.test')",
    );
  }
  console.log("Ready. Every demo login uses the same password, written in docs/DEMO.md.");
}
await Promise.all([pool.end(), admin.end()]);
