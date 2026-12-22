import { answer } from "@/server/api";
import { AppError } from "@/server/errors";
import { readPicture } from "@/server/files";
import { getAdmin } from "@/server/platform/context";
import { listPayments } from "@/server/platform/services";

/** An admin can open payment screenshots, and no other picture of any shop. */
export function GET(request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  return answer(request, async () => {
    if (!(await getAdmin())) throw new AppError("not_found", 404);
    const key = (await params).key.join("/");
    const isProof = (await listPayments()).some((payment) => payment.proofKey === key);
    if (!isProof) throw new AppError("not_found", 404);
    return readPicture(key);
  });
}
