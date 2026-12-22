import { route } from "@/server/api";
import { listParties, partyInput, saveParty } from "@/server/services/parties";

export const GET = route({}, ({ context }) => listParties(context));
export const POST = route({ body: partyInput }, ({ context, body }) => saveParty(context, body));
