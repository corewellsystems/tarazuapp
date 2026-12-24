import type { PartyRow } from "@/server/services/parties";
import type { Side } from "./khata-forms";

type Findable = { name: string; phone: string | null; active: boolean };

/** People whose name or mobile fits what was typed. Hidden ones are left out. */
export function searchParties<Party extends Findable>(parties: Party[], typed: string): Party[] {
  const text = typed.trim().toLowerCase();
  const digits = text.replace(/\D/g, "");
  return parties.filter((party) => party.active && (!text || party.name.toLowerCase().includes(text) || (digits.length > 2 && Boolean(party.phone?.includes(digits)))));
}

/** What was typed is the start of a new customer: a mobile number or a name. */
export const newPartyFrom = (typed: string) => (/^\d/.test(typed) ? { phone: typed } : { name: typed });

export const partiesOn = (parties: PartyRow[], side: Side) => parties.filter((party) => (side === "customer" ? party.isCustomer : party.isSupplier));

/** In the khata an area counts too, so a salesman sees everyone of one market. Hidden people stay in the list. */
export function searchKhata(parties: PartyRow[], typed: string): PartyRow[] {
  const text = typed.trim().toLowerCase();
  return parties.filter((party) => !text || [party.name, party.phone, party.area].some((value) => value?.toLowerCase().includes(text)));
}
