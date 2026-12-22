import { route } from "@/server/api";
import { heldInput, holdSale, listHeldSales } from "@/server/services/sales";

export const GET = route({}, ({ context }) => listHeldSales(context));
export const POST = route({ body: heldInput }, ({ context, body }) => holdSale(context, body));
