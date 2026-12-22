import { answer } from "@/server/api";
import { getContext } from "@/server/auth/context";
import { AppError } from "@/server/errors";
import { readPicture } from "@/server/files";

/** A shop can open only its own pictures. The first part of the key is the business. */
export function GET(request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  return answer(request, async () => {
    const context = await getContext();
    const { key } = await params;
    if (!context || key[0] !== context.business.id) throw new AppError("not_found", 404);
    return readPicture(key.join("/"));
  });
}
