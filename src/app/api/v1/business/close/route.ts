import { after } from "next/server";
import { route } from "@/server/api";
import { checkPassword, closeInput, closeShop, tellClosed } from "@/server/services/close-shop";

/** Closes the shop. After 30 days everything in it is deleted. */
export const POST = route({ body: closeInput }, async ({ context, body }) => {
  await checkPassword(context, body.password);
  await closeShop(context);
  after(() => tellClosed(context));
});
