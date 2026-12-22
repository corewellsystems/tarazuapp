import { route } from "@/server/api";
import { getPurchase } from "@/server/services/purchases";

export const GET = route({}, ({ context, params }) => getPurchase(context, params.id!));
