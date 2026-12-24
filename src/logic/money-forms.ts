import { uuidv7 } from "uuidv7";
import type { common } from "@/messages/common";
import type { money } from "@/messages/khata";
import { startOf, today } from "@/shared/dates";
import type { FieldSpec, RecordSpec, Say } from "./record-fields";

type Category = { name: string; kind: "expense" | "income" };
type MoneyFormsInput = { say: Say<typeof money>; common: Say<typeof common>; methods: { id: string; name: string }[]; categories: Category[] };

/** Money that is not a bill: expenses, income, the owner's own money, and moving it around. */
export function moneyForms({ say, common, methods, categories }: MoneyFormsInput): Record<"move" | "owner" | "income" | "expense", RecordSpec> {
  const methodOptions = methods.map((method) => ({ value: method.id, label: method.name }));
  const amount: FieldSpec = { name: "amount", label: common("amount"), kind: "money", required: true, half: true };
  const day: FieldSpec = { name: "day", label: say("day"), kind: "date", required: true, half: true };
  const note: FieldSpec = { name: "note", label: common("note") };
  const method = (label: string): FieldSpec => ({ name: "methodId", label, kind: "select", required: true, half: true, options: methodOptions });
  const initial = { methodId: methods[0]?.id, day: today() };
  const path = "/api/v1/payments/entries";

  /** An older day is saved at noon of that day. Today keeps the real time. */
  const entry = (kind: string | null) => (values: Record<string, unknown>) => {
    const { day: picked, ...rest } = values;
    const paidAt = picked === today() ? {} : { paidAt: new Date(startOf(String(picked)).getTime() + 12 * 60 * 60 * 1000).toISOString() };
    return { category: null, ...(kind ? { kind } : {}), ...rest, ...paidAt, id: uuidv7() };
  };
  const category = (kind: "expense" | "income"): FieldSpec => ({
    name: "category",
    label: say("forWhat"),
    hint: say("forWhatHint"),
    kind: "suggest",
    required: true,
    half: true,
    suggestions: categories.filter((one) => one.kind === kind).map((one) => one.name),
  });

  return {
    move: {
      path: "/api/v1/payments/transfers",
      initial: { fromMethodId: methods[0]?.id },
      toBody: (values) => ({ ...values, id: uuidv7() }),
      fields: [
        { name: "fromMethodId", label: say("moveFrom"), kind: "select", required: true, half: true, options: methodOptions },
        { name: "toMethodId", label: say("moveTo"), kind: "select", required: true, half: true, options: methodOptions },
        { ...amount, half: false },
        note,
      ],
    },
    owner: {
      path,
      initial: { ...initial, kind: "owner_out" },
      toBody: entry(null),
      fields: [
        {
          name: "kind",
          label: say("ownerText"),
          kind: "select",
          required: true,
          options: [
            { value: "owner_out", label: say("owner_out") },
            { value: "owner_in", label: say("owner_in") },
          ],
        },
        amount,
        method(say("method")),
        { ...day, half: false },
        note,
      ],
    },
    income: { path, initial, toBody: entry("income"), fields: [amount, category("income"), method(say("receivedIn")), day, note] },
    expense: { path, initial, toBody: entry("expense"), fields: [amount, category("expense"), method(say("paidFrom")), day, note] },
  };
}
