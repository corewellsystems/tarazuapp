import { uuidv7 } from "uuidv7";
import type { Context } from "@/server/auth/context";
import * as tables from "@/server/db/schema";
import { withBusiness } from "@/server/db/with-business";
import { addDays, dayOf, startOf, today } from "@/shared/dates";
import { billTotals, multiplyDivide, purchaseTotals, settleBill } from "@/shared/money";
import type { PaymentKind } from "@/shared/payments";

export type DemoItem = { id: string; unit: string; cost: number; price: number; demand: number; supplier: number; taxRate: number };
export type DemoShop = {
  /** One for each branch. The first gets the purchases and sends stock to the others. */
  branches: { context: Context; billsPerDay: number; sellerIds: string[] }[];
  items: DemoItem[];
  suppliers: string[];
  customers: string[];
  methods: { cash: string; bank: string; wallets: string[]; card: string };
  expenses: Record<"rent" | "power" | "tea" | "transport", { id: string; amount: number }>;
  ownerTakes: number;
  days: number;
};

const one = 1000;
const minutes = 60 * 1000;

/** The same "random" numbers every time, so the demo always looks the same. */
function makeChance(seed: number) {
  let state = seed;
  const next = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const between = (from: number, to: number) => from + Math.floor(next() * (to - from + 1));
  return { next, between, is: (share: number) => next() < share, pick: <T>(list: T[]): T => list[Math.floor(next() * list.length)]! };
}

type Row<Table extends { $inferInsert: unknown }> = Table["$inferInsert"];

/**
 * Writes some months of ordinary shop life: opening stock, weekly purchases,
 * bills, udhaar, expenses and the cash drawer. Totals come from the same money
 * module as real bills, so every report agrees.
 */
export async function writeHistory(shop: DemoShop): Promise<void> {
  const { branches, items, methods } = shop;
  const main = branches[0]!.context;
  const businessId = main.business.id;
  const owner = main.user.id;
  const chance = makeChance(items.length * 7919);
  const now = Date.now();
  const firstDay = addDays(today(), -shop.days);

  const rows = {
    adjustments: [] as Row<typeof tables.stockAdjustments>[],
    purchases: [] as Row<typeof tables.purchases>[],
    purchaseItems: [] as Row<typeof tables.purchaseItems>[],
    transfers: [] as Row<typeof tables.stockTransfers>[],
    transferItems: [] as Row<typeof tables.stockTransferItems>[],
    shifts: [] as Row<typeof tables.registerShifts>[],
    sales: [] as Row<typeof tables.sales>[],
    saleItems: [] as Row<typeof tables.saleItems>[],
    payments: [] as Row<typeof tables.payments>[],
  };
  const stock = branches.map(() => new Map<string, number>());
  const owed = new Map<string, number>();
  /** Money in each wallet and bank. */
  const held = new Map<string, number>();
  const serials = new Map<string, number>();
  const serial = (name: string) => {
    serials.set(name, (serials.get(name) ?? 0) + 1);
    return serials.get(name)!;
  };
  const move = (branch: number, itemId: string, quantity: number) => stock[branch]!.set(itemId, (stock[branch]!.get(itemId) ?? 0) + quantity);
  const pay = (branch: number, at: Date, kind: PaymentKind, direction: "in" | "out", methodId: string, amount: number, more: Partial<Row<typeof tables.payments>> = {}) => {
    if (amount > 0) {
      held.set(methodId, (held.get(methodId) ?? 0) + (direction === "in" ? amount : -amount));
      rows.payments.push({ id: uuidv7(), businessId, branchId: branches[branch]!.context.branch.id, methodId, direction, kind, amount, paidAt: at, createdBy: owner, ...more });
    }
  };
  /** Moves whole thousands of rupees to the bank. */
  const toBank = (branch: number, at: Date, from: string, amount: number) => {
    const whole = Math.floor(amount / 100_000) * 100_000;
    const transferId = uuidv7();
    pay(branch, at, "transfer", "out", from, whole, { transferId });
    pay(branch, at, "transfer", "in", methods.bank, whole, { transferId });
  };
  /** A little over a week of sales for one branch. */
  const target = (item: DemoItem, branch: number) => {
    const daily = (branches[branch]!.billsPerDay * item.demand) / 45;
    return Math.max(Math.ceil(daily * 12), 6) * one;
  };

  for (const [index, branch] of branches.entries()) {
    for (const item of items) {
      const quantity = target(item, index);
      rows.adjustments.push({
        id: uuidv7(), businessId, branchId: branch.context.branch.id, itemId: item.id, quantity, cost: multiplyDivide(item.cost, quantity, one),
        reason: "opening", adjustedAt: startOf(firstDay), createdBy: owner,
      });
      move(index, item.id, quantity);
    }
  }

  for (let day = firstDay; day <= today(); day = addDays(day, 1)) {
    const at = (hour: number, minute = 0) => new Date(startOf(day).getTime() + (hour * 60 + minute) * minutes);
    const isPast = (moment: Date) => moment.getTime() <= now;
    const passed = Math.round((startOf(day).getTime() - startOf(firstDay).getTime()) / (24 * 60 * minutes));
    const weekDay = passed % 7;
    const date = Number(day.slice(8));
    // Prices from suppliers creep up, so "first in, first out" has something to show.
    const costNow = (item: DemoItem) => multiplyDivide(item.cost, 1000 + Math.floor(passed / 15) * 4, 1000);

    // ------------------------------------------------ Purchases and transfers
    const supplierIndex = shop.suppliers.findIndex((_, index) => index + 1 === weekDay);
    if (supplierIndex >= 0 && isPast(at(10))) {
      const bought = items.filter((item) => item.supplier === supplierIndex).flatMap((item) => {
        const wanted = branches.reduce((sum, _, branch) => sum + Math.max(target(item, branch) - (stock[branch]!.get(item.id) ?? 0), 0), 0);
        return wanted > 0 ? [{ item, quantity: Math.ceil(wanted / (6 * one)) * 6 * one }] : [];
      });
      if (bought.length) {
        const id = uuidv7();
        const partyId = shop.suppliers[supplierIndex]!;
        const bill = purchaseTotals({ lines: bought.map(({ item, quantity }) => ({ unitPrice: costNow(item), quantity })), charges: chance.between(3, 12) * 10_000 });
        rows.purchases.push({
          id, businessId, branchId: main.branch.id, partyId, serial: serial("purchase"), supplierBill: String(chance.between(1200, 9800)), purchasedAt: at(10),
          subtotal: bill.subtotal, discount: 0, charges: bill.charges, grandTotal: bill.grandTotal, dueOn: addDays(day, 14), createdBy: owner,
        });
        bought.forEach(({ item, quantity }, position) => {
          rows.purchaseItems.push({ id: uuidv7(), businessId, purchaseId: id, position, itemId: item.id, quantity, baseQuantity: quantity, unitCost: costNow(item), total: bill.lines[position]!.total });
          move(0, item.id, quantity);
        });
        // Most of it now, and the old khata is cleared at each visit.
        const before = owed.get(partyId) ?? 0;
        pay(0, at(9, 45), "khata", "out", methods.bank, before, { partyId });
        const part = Math.floor((bill.grandTotal * chance.between(50, 80)) / 100 / 100_000) * 100_000;
        pay(0, at(10), "purchase", "out", methods.bank, part, { purchaseId: id, partyId });
        owed.set(partyId, bill.grandTotal - part);

        branches.slice(1).forEach((branch, offset) => {
          const index = offset + 1;
          const sent = bought.flatMap(({ item }) => {
            const missing = Math.floor((target(item, index) - (stock[index]!.get(item.id) ?? 0)) / one) * one;
            return missing > 0 && missing < (stock[0]!.get(item.id) ?? 0) ? [{ item, quantity: missing }] : [];
          });
          if (!sent.length) return;
          const transferId = uuidv7();
          rows.transfers.push({ id: transferId, businessId, serial: serial("transfer"), fromBranchId: main.branch.id, toBranchId: branch.context.branch.id, movedAt: at(11, 30), createdBy: owner });
          for (const { item, quantity } of sent) {
            rows.transferItems.push({ id: uuidv7(), businessId, transferId, itemId: item.id, quantity });
            move(0, item.id, -quantity);
            move(index, item.id, quantity);
          }
        });
      }
    }

    // ------------------------------------------------------ Khata payments
    for (const partyId of isPast(at(9)) ? shop.customers : []) {
      const balance = owed.get(partyId) ?? 0;
      if (balance < 100_000 || !chance.is(0.12)) continue;
      const amount = chance.is(0.5) ? balance : Math.floor(balance / 200_000) * 100_000;
      pay(0, at(9, chance.between(0, 9)), "khata", "in", chance.pick(methods.wallets), amount, { partyId });
      owed.set(partyId, balance - amount);
    }

    // ----------------------------------------------------- Bills and the drawer
    for (const [index, branch] of branches.entries()) {
      if (!isPast(at(9))) continue;
      const { context } = branch;
      const shiftId = uuidv7();
      const openingCash = 500_000;
      let drawer = openingCash;
      const seller = branch.sellerIds[passed % branch.sellerIds.length]!;

      // Fridays and the first days of the month are busier.
      const busy = (weekDay === 5 ? 1.25 : 1) * (date <= 5 ? 1.2 : 1);
      const count = Math.round(branch.billsPerDay * busy * (0.85 + chance.next() * 0.3));
      const times = Array.from({ length: count }, () => {
        const isEvening = chance.is(0.55);
        return at(isEvening ? chance.between(17, 21) : chance.between(9, 16), chance.between(10, 59));
      }).sort((a, b) => a.getTime() - b.getTime());

      for (const soldAt of times) {
        if (!isPast(soldAt)) break;
        const wanted = new Map<DemoItem, number>();
        const size = chance.is(0.5) ? chance.between(1, 2) : chance.between(3, 7);
        for (let tries = 0; wanted.size < size && tries < 40; tries += 1) {
          const item = chance.pick(items);
          if (chance.next() * 10 > item.demand || wanted.has(item)) continue;
          const quantity = item.unit === "kg" ? chance.pick([500, 1000, 1000, 2000, 5000]) : chance.pick([1, 1, 1, 2, 3]) * one;
          if ((stock[index]!.get(item.id) ?? 0) >= quantity) wanted.set(item, quantity);
        }
        if (wanted.size === 0) continue;

        const lines = [...wanted].map(([item, quantity]) => ({ item, quantity, unitPrice: item.price, taxRate: item.taxRate }));
        const gross = billTotals({ lines }).subtotal;
        const discount = gross > 100_000 && chance.is(0.06) ? { kind: "amount" as const, amount: chance.between(2, 10) * 1_000 } : undefined;
        const bill = billTotals({ lines, discount, roundTo: context.business.roundTo });

        const way = chance.next();
        const isUdhaar = way > 0.9 && shop.customers.length > 0;
        const partyId = isUdhaar ? chance.pick(shop.customers) : null;
        const wallet = !isUdhaar && way > 0.74 ? (way > 0.86 ? methods.card : chance.pick(methods.wallets)) : null;
        // People hand over the next useful note, and get change.
        const note = chance.pick([1, 10_000, 50_000, 100_000]);
        const cashGiven = wallet || isUdhaar ? 0 : Math.ceil(bill.grandTotal / note) * note;
        const settled = settleBill(bill.grandTotal, { cash: cashGiven, other: wallet ? bill.grandTotal : 0 });

        const id = uuidv7();
        rows.sales.push({
          id, businessId, branchId: context.branch.id, counterId: context.counter.id, shiftId, serial: serial(context.counter.code), partyId, soldAt,
          subtotal: bill.subtotal, discount: bill.discount, tax: bill.tax, charges: 0, roundOff: bill.roundOff, grandTotal: bill.grandTotal, cashGiven,
          dueOn: settled.balance > 0 ? addDays(day, 15) : null, createdBy: seller,
        });
        lines.forEach(({ item, quantity, unitPrice, taxRate }, position) => {
          const total = bill.lines[position]!;
          rows.saleItems.push({
            id: uuidv7(), businessId, saleId: id, position, itemId: item.id, quantity, baseQuantity: quantity, unitPrice,
            discount: total.discount, billDiscountShare: total.billDiscountShare, taxRate, tax: total.tax, total: total.total,
          });
          move(index, item.id, -quantity);
        });
        const links = { saleId: id, partyId, shiftId, createdBy: seller };
        if (wallet) pay(index, soldAt, "sale", "in", wallet, bill.grandTotal, links);
        else if (!isUdhaar) {
          pay(index, soldAt, "sale", "in", methods.cash, settled.paid, links);
          drawer += settled.paid;
        }
        if (partyId) owed.set(partyId, (owed.get(partyId) ?? 0) + settled.balance);
      }

      if (isPast(at(16))) {
        const tea = chance.between(8, 20) * 2_500;
        pay(index, at(16), "expense", "out", methods.cash, tea, { categoryId: shop.expenses.tea.id, shiftId });
        drawer -= tea;
      }
      const isClosed = isPast(at(22, 30));
      const difference = chance.is(0.2) ? chance.between(-8, 4) * 1_000 : 0;
      rows.shifts.push({
        id: shiftId, businessId, branchId: context.branch.id, counterId: context.counter.id, openedBy: seller, openedAt: at(9), openingCash,
        ...(isClosed ? { closedBy: seller, closedAt: at(22, 30), countedCash: drawer + difference } : {}),
      });
      // The owner leaves the opening cash in the drawer and banks the rest.
      if (isClosed) toBank(index, at(22, 45), methods.cash, drawer - openingCash);
    }

    // --------------------------------------------------- Expenses and the owner
    if (!isPast(at(12))) continue;
    // Card and wallet money goes to the bank every few days.
    if (weekDay % 3 === 0) for (const method of [methods.card, ...methods.wallets]) toBank(0, at(12, 30), method, (held.get(method) ?? 0) - 1_000_000);
    const spend = (kind: keyof DemoShop["expenses"], methodId: string, amount: number) => pay(0, at(12), "expense", "out", methodId, amount, { categoryId: shop.expenses[kind].id });
    if (date === 1) spend("rent", methods.bank, shop.expenses.rent.amount);
    if (date === 8) spend("power", methods.bank, shop.expenses.power.amount + chance.between(0, 9) * 50_000);
    if (weekDay === 3) spend("transport", methods.bank, shop.expenses.transport.amount);
    if (date === 5 || date === 20) pay(0, at(12), "owner", "out", methods.bank, shop.ownerTakes);
  }

  await withBusiness(businessId, async (tx) => {
    const insert = async <Table extends Parameters<typeof tx.insert>[0]>(table: Table, list: Row<Table>[]) => {
      for (let from = 0; from < list.length; from += 800) await tx.insert(table).values(list.slice(from, from + 800) as never);
    };
    await insert(tables.stockAdjustments, rows.adjustments);
    await insert(tables.purchases, rows.purchases);
    await insert(tables.purchaseItems, rows.purchaseItems);
    await insert(tables.stockTransfers, rows.transfers);
    await insert(tables.stockTransferItems, rows.transferItems);
    await insert(tables.registerShifts, rows.shifts);
    await insert(tables.sales, rows.sales);
    await insert(tables.saleItems, rows.saleItems);
    await insert(tables.payments, rows.payments);
  });
  console.log(`  ${rows.sales.length} bills and ${rows.purchases.length} purchases from ${firstDay} to ${dayOf(new Date(now))}`);
}
