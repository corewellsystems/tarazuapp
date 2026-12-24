import { uuidv7 } from "uuidv7";
import type { common } from "@/messages/common";
import type { khata } from "@/messages/khata";
import type { FieldSpec, RecordSpec, Say } from "./record-fields";

export type SavedParty = {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  area: string | null;
  isCustomer: boolean;
  isSupplier: boolean;
  openingBalance: number;
  creditLimit: number | null;
  creditDays: number | null;
  priceListId: string | null;
  active: boolean;
};

export type Side = "customer" | "supplier";
type PartyFormInput = { say: Say<typeof khata>; saved?: SavedParty; side: Side; priceLists: { id: string; name: string }[] };

/** Adds or changes a customer or supplier. */
export function partyForm({ say, saved, side, priceLists }: PartyFormInput): RecordSpec {
  const fields: FieldSpec[] = [
    { name: "name", label: say("name"), required: true },
    { name: "phone", label: say("phone"), kind: "phone", half: true },
    { name: "area", label: say("area"), half: true },
    { name: "address", label: say("address") },
    { name: "openingAmount", label: say("openingAmount"), hint: say("openingAmountHint"), kind: "money", half: true },
    {
      name: "openingSide",
      label: say("openingSide"),
      kind: "select",
      half: true,
      required: true,
      options: [
        { value: "they_owe", label: say("side_they_owe") },
        { value: "we_owe", label: say("side_we_owe") },
      ],
    },
    { name: "creditLimit", label: say("creditLimit"), kind: "money", half: true },
    { name: "creditDays", label: say("creditDays"), kind: "number", half: true },
    ...(priceLists.length
      ? [{ name: "priceListId", label: say("priceList"), kind: "select" as const, options: priceLists.map((list) => ({ value: list.id, label: list.name })) }]
      : []),
    { name: "isCustomer", label: say("isCustomer"), kind: "toggle", half: true },
    { name: "isSupplier", label: say("isSupplier"), kind: "toggle", half: true },
    ...(saved ? [{ name: "active", label: say("isActive"), kind: "toggle" as const }] : []),
  ];
  return {
    path: "/api/v1/parties",
    fields,
    initial: saved
      ? { ...saved, openingAmount: Math.abs(saved.openingBalance) || null, openingSide: saved.openingBalance < 0 ? "we_owe" : "they_owe" }
      : { isCustomer: side === "customer", isSupplier: side === "supplier", openingSide: side === "customer" ? "they_owe" : "we_owe" },
    toBody: (values) => ({ active: true, priceListId: null, ...values, id: saved?.id ?? uuidv7() }),
  };
}

type Direction = "in" | "out";
type Owing = { id: string; balance: number; isCustomer: boolean };

/** Receiving and giving money. The likely one comes first. */
export function likelyDirections(party: Owing): [Direction, Direction] {
  const theyOwe = party.balance > 0 || (party.balance === 0 && party.isCustomer);
  return theyOwe ? ["in", "out"] : ["out", "in"];
}

type KhataPaymentInput = { say: Say<typeof khata>; common: Say<typeof common>; party: Owing; direction: Direction; methods: { id: string; name: string }[] };

/** Money received from, or given to, a customer or supplier. The likely direction has the amount filled in. */
export function khataPaymentForm({ say, common, party, direction, methods }: KhataPaymentInput): RecordSpec {
  const isLikely = direction === likelyDirections(party)[0];
  return {
    path: "/api/v1/payments/khata",
    initial: { methodId: methods[0]?.id, amount: isLikely && party.balance !== 0 ? Math.abs(party.balance) : null },
    toBody: (values) => ({ ...values, id: uuidv7(), partyId: party.id, direction }),
    fields: [
      { name: "amount", label: common("amount"), kind: "money", required: true, half: true },
      { name: "methodId", label: say("howPaid"), kind: "select", required: true, half: true, options: methods.map((method) => ({ value: method.id, label: method.name })) },
      { name: "note", label: common("note") },
    ],
  };
}
