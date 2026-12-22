import { route } from "@/server/api";
import { moneyTransfer, transferMoney } from "@/server/services/payments";

export const POST = route({ body: moneyTransfer }, ({ context, body }) => transferMoney(context, body));
