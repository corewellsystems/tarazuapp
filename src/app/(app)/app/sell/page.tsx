import { openCorrection } from "@/logic/save-bill";
import { pageContext } from "@/server/page";
import { can } from "@/server/auth/context";
import { getCatalog } from "@/server/services/items";
import { listParties } from "@/server/services/parties";
import { listMethods } from "@/server/services/payments";
import { getSale } from "@/server/services/sales";
import { SellScreen } from "./sell-screen";

export default async function SellPage({ searchParams }: PageProps<"/app/sell">) {
  const context = await pageContext("sales.create");
  const { correct } = await searchParams;
  const [items, methods, customers, old] = await Promise.all([
    getCatalog(context),
    listMethods(context),
    listParties(context, "customer"),
    typeof correct === "string" && can(context, "sales.cancel") ? getSale(context, correct) : null,
  ]);

  const { data, correcting } = openCorrection({ items, methods, customers }, old, context.branch.id);
  return <SellScreen key={correcting?.id ?? "new"} data={data} correcting={correcting} />;
}
