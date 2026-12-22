import { route } from "@/server/api";
import { onlineItemInput, setOnlineItem } from "@/server/services/store";

export const PATCH = route({ body: onlineItemInput }, ({ context, params, body }) => setOnlineItem(context, params.id!, body));
