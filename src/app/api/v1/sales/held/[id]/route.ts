import { route } from "@/server/api";
import { dropHeldSale } from "@/server/services/sales";

export const DELETE = route({}, ({ context, params }) => dropHeldSale(context, params.id!));
