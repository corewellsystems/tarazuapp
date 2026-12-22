import { route } from "@/server/api";
import { adjustmentInput, adjustStock } from "@/server/services/stock";

export const POST = route({ body: adjustmentInput }, ({ context, body }) => adjustStock(context, body));
