import { after } from "next/server";
import { adminRoute } from "@/server/platform/context";
import { decidePayment, decision, emailDecision } from "@/server/platform/services";

export const POST = adminRoute(decision, async ({ admin, params, body }) => {
  await decidePayment(admin.id, params.id!, body);
  after(() => emailDecision(params.id!));
});
