import { getTranslations } from "next-intl/server";
import { PrintButton } from "@/components/app/print-button";
import { Quantity } from "@/components/app/quantity";
import { LinkButton } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { PageHeader, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { getLoad } from "@/server/services/distribution";
import { listMethods } from "@/server/services/payments";
import { OrderLines, orderValue } from "../../order-lines";
import { DeliverButton } from "./deliver-button";

/** What to put on the vehicle, and where it goes. It prints as one sheet for the salesman. */
export default async function LoadPage({ params }: PageProps<"/app/bookings/loads/[id]">) {
  const context = await pageContext("distribution.manage", "distribution");
  const { id } = await params;
  const [load, methods] = await Promise.all([getLoad(context, id), listMethods(context)]);
  const t = await getTranslations("Delivery");
  const isOpen = !load.closedAt && !context.isReadOnly;

  return (
    <>
      <p className="hidden text-lg font-semibold print:block">{context.business.name}</p>
      <PageHeader
        title={t("loadForm", { number: load.serial })}
        text={
          <>
            {load.salesman}
            {load.vehicle && <bdi>, {load.vehicle}</bdi>}, <When at={load.day} />
          </>
        }
      >
        <div className="no-print flex flex-wrap gap-2.5">
          {isOpen && (
            <ConfirmButton look="second" title={`${t("finish")}?`} text={t("finishText")} confirmLabel={t("finish")} path={`/api/v1/loads/${load.id}/close`}>
              {t("finish")}
            </ConfirmButton>
          )}
          <PrintButton />
        </div>
      </PageHeader>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Panel title={t("loadList")}>
          <ul className="divide-y divide-line">
            {load.items.map((item, index) => (
              <li key={index} className="flex items-baseline justify-between gap-4 px-5 py-3">
                <span className="font-semibold">{item.name}</span>
                <span className="text-end">
                  {item.parts.map((part, at) => (
                    <span key={at} className="block text-lg font-semibold">
                      <Quantity value={part.quantity} unit={item.unit} pack={part.pack} />
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title={t("stops")}>
          <ul className="divide-y divide-line">
            {load.bookings.map((order) => (
              <li key={order.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <div>
                    <p className="font-semibold">{order.party.name}</p>
                    <p className="text-sm text-soft">
                      {[order.party.area, order.party.address].filter(Boolean).join(", ")} <bdi dir="ltr">{order.party.phone}</bdi>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Money paisa={order.billTotal ?? orderValue(order)} className="font-semibold" />
                    <span className="no-print">
                      {order.saleId ? (
                        <LinkButton size="small" href={`/app/sales/${order.saleId}`}>
                          {t("seeBill")}
                        </LinkButton>
                      ) : (
                        isOpen && !order.cancelledAt && <DeliverButton order={order} methods={methods} />
                      )}
                    </span>
                  </div>
                </div>
                <OrderLines lines={order.lines} />
                {order.note && <p className="mt-1 text-sm text-soft">{order.note}</p>}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
