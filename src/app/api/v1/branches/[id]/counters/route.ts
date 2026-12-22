import { route } from "@/server/api";
import { addCounter } from "@/server/services/business";

export const POST = route({}, ({ context, params }) => addCounter(context, params.id!));
