import { route } from "@/server/api";
import { getSale } from "@/server/services/sales";

export const GET = route({}, ({ context, params }) => getSale(context, params.id!));
