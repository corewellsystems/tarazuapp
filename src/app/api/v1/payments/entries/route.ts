import { route } from "@/server/api";
import { addMoneyEntry, moneyEntry } from "@/server/services/payments";

export const POST = route({ body: moneyEntry }, ({ context, body }) => addMoneyEntry(context, body));
