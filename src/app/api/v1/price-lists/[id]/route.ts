import { route } from "@/server/api";
import { listPriceInput, setListPrices } from "@/server/services/items";

export const PATCH = route({ body: listPriceInput }, ({ context, params, body }) => setListPrices(context, params.id!, body));
