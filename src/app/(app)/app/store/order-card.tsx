"use client";

import { WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PaidNow, usePaidNow } from "@/components/app/paid-now";
import { Quantity } from "@/components/app/quantity";
import { useShop } from "@/components/app/shop";
import { Button, LinkButton } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { When } from "@/components/ui/when";
import { callApi, useErrorText, useSave } from "@/lib/api";
import { openWhatsapp } from "@/lib/whatsapp";
import type { OrderRow, OrderStatus } from "@/server/services/store";
import { billTotals, lineTotal } from "@/shared/money";
import { useRouter } from "next/navigation";

type Method = { id: string; name: string };
type OrderCardProps = { order: OrderRow; methods: Method[]; slug: string; shopName: string; isReadOnly: boolean };

const tones: Record<OrderStatus, "warn" | "plain" | "good" | "bad"> = { new: "warn", confirmed: "plain", sent: "plain", delivered: "good", cancelled: "bad" };

/** One online order, with the one thing to do next. */
export function OrderCard({ order, methods, slug, shopName, isReadOnly }: OrderCardProps) {
  const t = useTranslations("Store");
  const tCommon = useTranslations("Common");
  const { business } = useShop();
  const bill = billTotals({ lines: order.lines, charges: order.deliveryFee, roundTo: business.roundTo });
  const message = () => {
    const text = t("message", { name: order.customerName, shop: shopName, number: order.serial });
    return `${text}\n${t("seeOrder")} ${window.location.origin}/shop/${slug}/orders/${order.id}`;
  };
  const isOpen = order.status === "new" || order.status === "confirmed" || order.status === "sent";

  return (
    <li className={`flex flex-col rounded-2xl border bg-surface p-5 shadow-card ${order.status === "new" ? "border-cream-line" : "border-line"}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold">{t("order", { number: order.serial })}</p>
          <p className="text-sm text-soft">
            <When at={order.at} time />
          </p>
        </div>
        <Badge tone={tones[order.status]}>{t(`status_${order.status}`)}</Badge>
      </div>

      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <p>
            <span className="font-semibold">{order.customerName}</span>{" "}
            <bdi dir="ltr" className="text-soft">
              {order.phone}
            </bdi>
          </p>
          <p>
            {order.address}, {order.city}
          </p>
          {order.note && <p className="text-soft">{order.note}</p>}
          {order.cancelReason && <p className="text-owed">{order.cancelReason}</p>}
        </div>
        <Button size="small" aria-label="WhatsApp" onClick={() => openWhatsapp(order.phone, message())}>
          <WhatsappLogoIcon size={20} />
        </Button>
      </div>

      <ul className="mt-3 flex-1 border-t border-line pt-3">
        {order.lines.map((line, index) => (
          <li key={index} className="flex justify-between gap-4 py-0.5">
            <span>
              {line.name} <Quantity value={line.quantity} unit={line.unit} />
            </span>
            <Money paisa={lineTotal(line).net} />
          </li>
        ))}
        {bill.tax > 0 && <Extra text={t("tax")} amount={bill.tax} />}
        {order.deliveryFee > 0 && <Extra text={t("deliveryCharge")} amount={order.deliveryFee} />}
        <li className="mt-2 flex items-baseline justify-between gap-4 border-t border-line pt-2 font-semibold">
          {tCommon("total")}
          <Money paisa={bill.grandTotal} className="text-xl font-bold" />
        </li>
      </ul>

      {isOpen && !isReadOnly && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <ConfirmButton
            look="quiet"
            size="small"
            method="PATCH"
            title={`${t("cancelOrder")}?`}
            text={t("cancelText")}
            confirmLabel={t("cancelOrder")}
            path={`/api/v1/store/orders/${order.id}`}
            body={{ to: "cancelled" }}
            asksReason
          >
            {t("cancelOrder")}
          </ConfirmButton>
          {order.status === "new" && <StepButton orderId={order.id} to="confirmed" text={t("confirm")} />}
          {order.status === "confirmed" && <StepButton orderId={order.id} to="sent" text={t("send")} />}
          {order.status === "sent" && <DeliveredButton order={order} total={bill.grandTotal} methods={methods} />}
        </div>
      )}
      {order.saleId && (
        <LinkButton size="small" className="mt-4 self-start" href={`/app/sales/${order.saleId}`}>
          {t("seeBill")}
        </LinkButton>
      )}
    </li>
  );
}

function Extra({ text, amount }: { text: string; amount: number }) {
  return (
    <li className="flex justify-between gap-4 py-0.5 text-soft">
      {text}
      <Money paisa={amount} />
    </li>
  );
}

function StepButton({ orderId, to, text }: { orderId: string; to: "confirmed" | "sent"; text: string }) {
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const router = useRouter();
  const [isSaving, setSaving] = useState(false);

  async function move() {
    setSaving(true);
    const { error } = await callApi("PATCH", `/api/v1/store/orders/${orderId}`, { to });
    setSaving(false);
    toast(error ? errorText(error) : tCommon("saved"));
    router.refresh();
  }

  return (
    <Button look="main" disabled={isSaving} onClick={move}>
      {text}
    </Button>
  );
}

function DeliveredButton({ order, total, methods }: { order: OrderRow; total: number; methods: Method[] }) {
  const t = useTranslations("Store");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [isOpen, setOpen] = useState(false);
  const paid = usePaidNow(total, methods);

  async function submit() {
    const done = await save("PATCH", `/api/v1/store/orders/${order.id}`, { to: "delivered", payments: paid.payments });
    if (done === null) return;
    toast(tCommon("saved"));
    setOpen(false);
  }

  return (
    <>
      <Button look="main" onClick={() => setOpen(true)}>
        {t("deliver")}
      </Button>
      <Dialog open={isOpen} onClose={() => setOpen(false)} title={t("deliverTitle", { number: order.serial })}>
        <p className="text-soft">{t("deliverText")}</p>
        <PaidNow paid={paid} methods={methods} />
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
            {errorText(error)}
          </p>
        )}
        <Button look="main" className="mt-5 w-full" disabled={isSaving || !paid.isRight} onClick={submit}>
          {isSaving ? tCommon("saving") : t("deliver")}
        </Button>
      </Dialog>
    </>
  );
}
