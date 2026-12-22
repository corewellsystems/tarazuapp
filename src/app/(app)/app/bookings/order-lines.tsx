import { Quantity } from "@/components/app/quantity";
import type { BookingRow } from "@/server/services/distribution";
import { lineTotal } from "@/shared/money";

/** What the order is worth at the agreed prices, before tax. */
export const orderValue = (order: BookingRow) => order.lines.reduce((sum, line) => sum + lineTotal(line).net, 0);

export function OrderLines({ lines }: { lines: BookingRow["lines"] }) {
  return (
    <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-0.5">
      {lines.map((line, index) => (
        <li key={index}>
          {line.name} <Quantity value={line.quantity} unit={line.unit} pack={line.pack} />
        </li>
      ))}
    </ul>
  );
}
