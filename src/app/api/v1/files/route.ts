import { route } from "@/server/api";
import { notInDemo } from "@/server/auth/context";
import { AppError } from "@/server/errors";
import { savePicture } from "@/server/files";

/** Saves one picture and gives its key, to be saved with an item, payment or store. */
export const POST = route({}, async ({ context, request }) => {
  notInDemo(context);
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) throw new AppError("not_a_picture", 415);
  return { key: await savePicture(context.business.id, file) };
});
