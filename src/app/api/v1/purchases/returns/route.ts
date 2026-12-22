import { route } from "@/server/api";
import { purchaseReturnInput, returnPurchase } from "@/server/services/purchases";

export const POST = route({ body: purchaseReturnInput }, ({ context, body }) => returnPurchase(context, body));
