"use client";

import { useTranslations } from "next-intl";
import { Money } from "@/components/ui/money";
import type { PublicOrder } from "@/server/services/store";
import { formatQuantity, lineTotal } from "@/shared/money";
import { Totals } from "../../totals";
import { useItemName } from "../../use-basket";
import { orderBill } from "../order-bill";

/** What was ordered and what it costs. */
export function OrderLines({ order, roundTo }: { order: PublicOrder; roundTo: number }) {
  const tItems = useTranslations("Items");
  const nameOf = useItemName();
  const bill = orderBill(order, roundTo);
  return (
    <>
      <ul className="mt-5 border-t border-line pt-3">
        {order.lines.map((line) => (
          <li key={line.itemId} className="flex justify-between gap-4 py-1">
            <span>
              {nameOf(line)}{" "}
              <span className="text-soft">
                <bdi dir="ltr">{formatQuantity(line.quantity)}</bdi> {tItems(`short_${line.unit}`)}
              </span>
            </span>
            <Money paisa={lineTotal(line).net} />
          </li>
        ))}
      </ul>
      <Totals bill={bill} itemsTotal={bill.subtotal} deliveryFee={order.deliveryFee} />
    </>
  );
}
