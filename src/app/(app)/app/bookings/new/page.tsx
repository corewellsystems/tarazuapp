import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { listWorkers } from "@/server/services/distribution";
import { getCatalog } from "@/server/services/items";
import { listParties } from "@/server/services/parties";
import { BookingForm } from "./booking-form";

export default async function NewBookingPage() {
  const context = await pageContext("distribution.manage", "distribution");
  const [items, customers, workers] = await Promise.all([getCatalog(context), listParties(context, "customer"), listWorkers(context)]);
  if (workers.length === 0) redirect("/app/bookings");
  const t = await getTranslations("Delivery");
  return (
    <>
      <PageHeader title={t("add")} />
      <BookingForm items={items} customers={customers} workers={workers} />
    </>
  );
}
