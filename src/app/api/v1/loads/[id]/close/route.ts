import { route } from "@/server/api";
import { closeLoad } from "@/server/services/distribution";

export const POST = route({}, ({ context, params }) => closeLoad(context, params.id!));
