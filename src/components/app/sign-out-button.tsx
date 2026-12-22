"use client";

import { SignOutIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { waitingBills } from "@/lib/device-store";
import { forgetShop } from "@/lib/offline";
import { openFresh } from "@/lib/open-fresh";

export function SignOutButton() {
  const t = useTranslations("Common");
  const tOffline = useTranslations("Offline");
  const [waiting, setWaiting] = useState(0);

  async function signOut() {
    // Unsent bills need this login to be sent, so it stays until they are.
    const bills = await waitingBills();
    if (bills.length > 0) return setWaiting(bills.length);
    await authClient.signOut();
    await forgetShop();
    // A full page load clears everything this person had on screen.
    openFresh("/login");
  }

  return (
    <>
      <button type="button" onClick={signOut} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-soft hover:bg-canvas hover:text-ink">
        <SignOutIcon size={20} className="rtl:-scale-x-100" />
        {t("signOut")}
      </button>
      {waiting > 0 && (
        <p role="alert" className="mb-2 rounded-xl bg-owed-tint px-3 py-2 text-sm text-owed">
          {tOffline("signOutFirst", { count: waiting })}
        </p>
      )}
    </>
  );
}
