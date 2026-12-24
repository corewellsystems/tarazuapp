"use client";

import { ArrowsClockwiseIcon, WarningIcon, WifiSlashIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { When } from "@/components/ui/when";
import { startOfflineHelper, useIsOnline } from "@/lib/offline";
import { dropWaitingBill, sendWaitingBills, useWaitingBills } from "@/lib/outbox";
import { useErrorText } from "@/logic/use-error-text";
import { useShop } from "./shop";

const tryEvery = 20_000;

/**
 * Says when there is no internet and how many bills are waiting, and sends them
 * by itself. It is silent when there is nothing to say.
 */
export function OutboxStatus() {
  const t = useTranslations("Offline");
  const errorText = useErrorText();
  const router = useRouter();
  const toast = useToast();
  const isOnline = useIsOnline();
  const { business } = useShop();
  const waiting = useWaitingBills(business.id);
  const [isOpen, setOpen] = useState(false);

  async function sendNow() {
    const sent = await sendWaitingBills(business.id);
    if (sent === 0) return;
    toast(t("sent", { count: sent }));
    router.refresh();
  }
  const send = useEffectEvent(() => void sendNow());

  useEffect(() => {
    void startOfflineHelper();
  }, []);
  useEffect(() => {
    if (isOnline) send();
  }, [isOnline]);
  useEffect(() => {
    if (waiting.length === 0) return;
    const timer = setInterval(() => send(), tryEvery);
    return () => clearInterval(timer);
  }, [waiting.length]);

  const problems = waiting.filter((bill) => bill.problem);
  if (isOnline && waiting.length === 0) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold ${problems.length ? "bg-owed-tint text-owed" : "cream-box"}`}
      >
        {problems.length ? <WarningIcon size={18} weight="bold" /> : isOnline ? <ArrowsClockwiseIcon size={18} weight="bold" /> : <WifiSlashIcon size={18} weight="bold" />}
        <span className="max-sm:hidden">{isOnline ? t("waiting", { count: waiting.length }) : t("noInternet")}</span>
        {waiting.length > 0 && <span className="sm:hidden">{waiting.length}</span>}
      </button>

      <Dialog open={isOpen} onClose={() => setOpen(false)} title={isOnline ? t("waiting", { count: waiting.length }) : t("noInternet")}>
        <p className="text-soft">{t("explain")}</p>
        {waiting.length > 0 && (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {waiting.map((bill) => (
              <li key={bill.id} className="px-4 py-3">
                <div className="flex items-baseline justify-between gap-4">
                  <bdi dir="ltr" className="font-semibold">
                    {bill.offlineCode}
                  </bdi>
                  <span className="text-sm text-soft">{bill.input.soldAt && <When at={bill.input.soldAt} time />}</span>
                  <Money paisa={bill.grandTotal} className="font-semibold" />
                </div>
                {bill.problem && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-owed">
                    <span>{errorText({ code: bill.problem })}</span>
                    <Button size="small" look="danger" onClick={() => dropWaitingBill(bill.id)}>
                      {t("drop")}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {waiting.length > 0 && (
          <Button look="main" className="mt-4 w-full" disabled={!isOnline} onClick={sendNow}>
            {t("sendNow")}
          </Button>
        )}
      </Dialog>
    </>
  );
}
