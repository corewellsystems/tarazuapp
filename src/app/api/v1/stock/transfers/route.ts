import { route } from "@/server/api";
import { makeTransfer, transferInput } from "@/server/services/stock";

export const POST = route({ body: transferInput }, ({ context, body }) => makeTransfer(context, body));
