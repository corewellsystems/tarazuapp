import { after } from "next/server";
import { route } from "@/server/api";
import { AppError } from "@/server/errors";
import { isInApp } from "@/server/in-app";
import { emailAboutPayment, planPayment, sendPlanPayment } from "@/server/services/plan";

export const POST = route({ body: planPayment }, async ({ context, body }) => {
  if (await isInApp()) throw new AppError("not_in_app", 403);
  const sent = await sendPlanPayment(context, body);
  // After the answer, so a mail problem never loses a payment.
  after(() => emailAboutPayment(context, body));
  return sent;
});
