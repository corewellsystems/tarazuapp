import { route } from "@/server/api";
import { addQuickCustomer, quickParty } from "@/server/services/parties";

export const POST = route({ body: quickParty }, ({ context, body }) => addQuickCustomer(context, body));
