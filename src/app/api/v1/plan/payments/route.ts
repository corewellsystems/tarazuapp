import { after } from "next/server";
import { route } from "@/server/api";
import { emailAboutPayment, planPayment, sendPlanPayment } from "@/server/services/plan";

export const POST = route({ body: planPayment }, async ({ context, body }) => {
  const sent = await sendPlanPayment(context, body);
  // After the answer, so a mail problem never loses a payment.
  after(() => emailAboutPayment(context, body));
  return sent;
});
