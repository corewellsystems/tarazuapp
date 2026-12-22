import { route } from "@/server/api";
import { getParty } from "@/server/services/parties";

export const GET = route({}, ({ context, params }) => getParty(context, params.id!));
