import { route } from "@/server/api";
import { moveOrder, orderStep } from "@/server/services/store";

export const PATCH = route({ body: orderStep }, ({ context, params, body }) => moveOrder(context, params.id!, body));
