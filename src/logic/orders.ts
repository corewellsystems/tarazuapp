import type { store } from "@/messages/store";
import type { OrderRow, OrderStatus } from "@/server/services/store";
import { billTotals } from "@/shared/money";
import type { Say } from "./record-fields";

export const orderTones: Record<OrderStatus, "warn" | "plain" | "good" | "bad"> = { new: "warn", confirmed: "plain", sent: "plain", delivered: "good", cancelled: "bad" };

export const isFinished = (order: OrderRow) => order.status === "delivered" || order.status === "cancelled";

export const orderBill = (order: OrderRow, roundTo: number) => billTotals({ lines: order.lines, charges: order.deliveryFee, roundTo });

/** What the shop writes to the customer. The link shows how far the order is. */
export function orderMessage(say: Say<typeof store>, order: OrderRow, shop: { name: string; slug: string }, site: string): string {
  const text = say("message", { name: order.customerName, shop: shop.name, number: order.serial });
  return `${text}\n${say("seeOrder")} ${site}/shop/${shop.slug}/orders/${order.id}`;
}
