"use client";

import { TruckIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { RecordDialog } from "@/components/ui/record-form";
import { When } from "@/components/ui/when";
import type { BookingRow } from "@/server/services/distribution";
import { today } from "@/shared/dates";
import { OrderLines, orderValue } from "./order-lines";

type WaitingOrdersProps = { orders: BookingRow[]; workers: { id: string; name: string }[]; isReadOnly: boolean };

/** Orders to be delivered, by area. Tick the ones that go together and put them on a vehicle. */
export function WaitingOrders({ orders, workers, isReadOnly }: WaitingOrdersProps) {
  const t = useTranslations("Delivery");
  const router = useRouter();
  const [picked, setPicked] = useState<string[]>([]);
  // An order that has just been loaded is no longer in the list.
  const chosen = picked.filter((id) => orders.some((order) => order.id === id));

  return (
    <Panel
      title={t("open")}
      action={
        chosen.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-soft">{t("loadCount", { count: chosen.length })}</span>
            <RecordDialog
              title={t("load")}
              button={
                <>
                  <TruckIcon size={18} />
                  {t("load")}
                </>
              }
              buttonProps={{ look: "dark", size: "small" }}
              path="/api/v1/loads"
              initial={{ day: today(), salesmanId: workers[0]?.id }}
              toBody={(values) => ({ ...values, id: uuidv7(), note: null, bookingIds: chosen })}
              fields={[
                { name: "salesmanId", label: t("salesman"), kind: "select", required: true, options: workers.map((one) => ({ value: one.id, label: one.name })) },
                { name: "vehicle", label: t("vehicle"), half: true },
                { name: "day", label: t("day"), kind: "date", required: true, half: true },
              ]}
              onSaved={(saved: { id: string }) => router.push(`/app/bookings/loads/${saved.id}`)}
            />
          </div>
        )
      }
    >
      {orders.length === 0 ? (
        <Empty text={t("openEmpty")} />
      ) : (
        <ul className="divide-y divide-line">
          {orders.map((order) => (
            <li key={order.id} className="flex items-start gap-4 px-5 py-4">
              {!isReadOnly && (
                <label className="-m-2 grid h-11 w-11 shrink-0 cursor-pointer place-items-center">
                  <input
                    type="checkbox"
                    aria-label={t("choose", { number: order.serial })}
                    className="h-5 w-5 accent-ink"
                    checked={chosen.includes(order.id)}
                    onChange={(event) => setPicked(event.target.checked ? [...chosen, order.id] : chosen.filter((id) => id !== order.id))}
                  />
                </label>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className="font-semibold">
                    {order.party.name}
                    {order.party.area && <span className="font-normal text-soft">, {order.party.area}</span>}
                  </p>
                  <Money paisa={orderValue(order)} className="font-semibold" />
                </div>
                <p className="text-sm text-soft">
                  {t("number")} {order.serial}, {order.booker}, <When at={order.deliverOn} />
                </p>
                <OrderLines lines={order.lines} />
              </div>
              {!isReadOnly && (
                <ConfirmButton look="quiet" size="small" title={`${t("cancelOrder")}?`} text={t("cancelOrderText")} confirmLabel={t("cancelOrder")} path={`/api/v1/bookings/${order.id}/cancel`} asksReason>
                  {t("cancelOrder")}
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
