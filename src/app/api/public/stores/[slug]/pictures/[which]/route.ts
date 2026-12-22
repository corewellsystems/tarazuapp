import { answer } from "@/server/api";
import { AppError } from "@/server/errors";
import { readPicture } from "@/server/files";
import { storePictureKey } from "@/server/services/store";

/** "which" is logo, banner or an item's ID. The private address of the file is never shown. */
export function GET(request: Request, { params }: { params: Promise<{ slug: string; which: string }> }) {
  return answer(request, async () => {
    const { slug, which } = await params;
    const key = await storePictureKey(slug, which);
    if (!key) throw new AppError("not_found", 404);
    const picture = await readPicture(key);
    return new Response(picture.body, { headers: { "Content-Type": picture.headers.get("Content-Type")!, "Cache-Control": "public, max-age=3600" } });
  });
}
