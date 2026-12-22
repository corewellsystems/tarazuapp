import { route } from "@/server/api";
import { branchInput, updateBranch } from "@/server/services/business";

export const PATCH = route({ body: branchInput }, ({ context, params, body }) => updateBranch(context, params.id!, body));
