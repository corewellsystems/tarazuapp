import type { PublicOrder } from "@/server/services/store";
import { billTotals } from "@/shared/money";

/** What the customer pays for this order. */
export const orderBill = (order: PublicOrder, roundTo: number) => billTotals({ lines: order.lines, charges: order.deliveryFee, roundTo });
