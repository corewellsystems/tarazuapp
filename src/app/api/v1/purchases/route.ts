import { route } from "@/server/api";
import { period } from "@/server/services/inputs";
import { listPurchases, makePurchase, purchaseInput } from "@/server/services/purchases";

export const GET = route({ query: period }, ({ context, query }) => listPurchases(context, query));
export const POST = route({ body: purchaseInput }, ({ context, body }) => makePurchase(context, body));
