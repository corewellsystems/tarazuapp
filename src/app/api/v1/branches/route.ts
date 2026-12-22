import { route } from "@/server/api";
import { addBranch, branchInput } from "@/server/services/business";

export const POST = route({ body: branchInput }, ({ context, body }) => addBranch(context, body));
