import { adminRoute } from "@/server/platform/context";
import { giftInput, giveDays } from "@/server/platform/services";

export const POST = adminRoute(giftInput, ({ params, body }) => giveDays(params.id!, body));
