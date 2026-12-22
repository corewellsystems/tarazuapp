import { route } from "@/server/api";
import { listLoads, loadInput, makeLoad } from "@/server/services/distribution";

export const GET = route({}, ({ context }) => listLoads(context));
export const POST = route({ body: loadInput }, ({ context, body }) => makeLoad(context, body));
