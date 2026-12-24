import { uuidv7 } from "uuidv7";
import type { common } from "@/messages/common";
import type { items } from "@/messages/items";
import { formatQuantity } from "@/shared/money";
import type { RecordSpec, Say } from "./record-fields";

const reasons = ["count", "damaged", "lost", "own_use", "found"] as const;

type AdjustFormInput = { say: Say<typeof items>; common: Say<typeof common>; itemId: string; stock: number; seesCost: boolean };

/** Corrects the stock of one item: after counting it, or because some was lost or found. */
export function adjustForm({ say, common, itemId, stock, seesCost }: AdjustFormInput): RecordSpec {
  const isCount = (values: Record<string, unknown>) => values.reason === "count";
  return {
    path: "/api/v1/stock/adjustments",
    initial: { reason: "count" },
    toBody: ({ counted, changed, ...values }) => ({ ...values, id: uuidv7(), itemId, quantity: counted ?? changed }),
    fields: [
      { name: "reason", label: say("adjustWhy"), kind: "select", required: true, options: reasons.map((reason) => ({ value: reason, label: say(`reason_${reason}`) })) },
      { name: "counted", label: say("counted"), hint: `${say("stock")}: ${formatQuantity(stock)}`, kind: "quantity", required: true, showIf: isCount },
      { name: "changed", label: say("howMany"), kind: "quantity", required: true, showIf: (values) => !isCount(values) },
      ...(seesCost ? [{ name: "unitCost", label: say("openingCost"), kind: "money" as const, showIf: (values: Record<string, unknown>) => values.reason === "found" }] : []),
      { name: "note", label: common("note") },
    ],
  };
}
