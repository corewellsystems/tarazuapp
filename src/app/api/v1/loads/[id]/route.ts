import { route } from "@/server/api";
import { getLoad } from "@/server/services/distribution";

export const GET = route({}, ({ context, params }) => getLoad(context, params.id!));
