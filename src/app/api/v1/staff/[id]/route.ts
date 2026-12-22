import { route } from "@/server/api";
import { staffChange, updateStaff } from "@/server/services/staff";

export const PATCH = route({ body: staffChange }, ({ context, params, body }) => updateStaff(context, params.id!, body));
