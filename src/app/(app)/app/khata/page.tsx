import { pageContext } from "@/server/page";
import { can } from "@/server/auth/context";
import { listPriceLists } from "@/server/services/items";
import { listParties } from "@/server/services/parties";
import { KhataList } from "./khata-list";

export default async function KhataPage({ searchParams }: PageProps<"/app/khata">) {
  const context = await pageContext("parties.view");
  const { side } = await searchParams;
  const [parties, priceLists] = await Promise.all([
    listParties(context),
    can(context, "parties.edit") && can(context, "items.view") ? listPriceLists(context) : [],
  ]);
  return <KhataList parties={parties} priceLists={priceLists} startSide={side === "suppliers" ? "supplier" : "customer"} />;
}
