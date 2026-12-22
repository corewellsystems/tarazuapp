import { answer, readBody } from "@/server/api";
import { customerLoginInput, dropPass, keepPass, openCustomer } from "@/server/services/store-customers";
import { visitorIp } from "@/server/visitor";

type Extra = { params: Promise<{ slug: string }> };

/** A customer signs in to one shop's store, or makes a login there. */
export function POST(request: Request, { params }: Extra) {
  return answer(request, async () => {
    const { slug } = await params;
    await keepPass(slug, await openCustomer(slug, visitorIp(request), await readBody(request, customerLoginInput)));
  });
}

export function DELETE(request: Request, { params }: Extra) {
  return answer(request, async () => dropPass((await params).slug));
}
