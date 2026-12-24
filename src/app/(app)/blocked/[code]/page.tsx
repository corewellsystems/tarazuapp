import { getTranslations } from "next-intl/server";
import { SignOutButton } from "@/components/app/sign-out-button";
import { AuthShell } from "@/components/auth/auth-shell";
import { When } from "@/components/ui/when";
import { getClosedShop } from "@/server/services/close-shop";
import { daysToReopen } from "@/shared/close-shop";
import { addDays, dayOf } from "@/shared/dates";
import { ReopenButton } from "./reopen-button";

const reasons = ["suspended", "seat_locked", "no_branch", "shop_closed", "app_locked"] as const;

/** Shown when a login works but the shop cannot be opened. */
export default async function BlockedPage({ params }: PageProps<"/blocked/[code]">) {
  const { code } = await params;
  const reason = reasons.find((one) => one === code) ?? "suspended";
  const t = await getTranslations("Errors");
  return (
    <AuthShell title={t(reason)}>
      {reason === "shop_closed" && <ClosedShop />}
      <SignOutButton />
    </AuthShell>
  );
}

async function ClosedShop() {
  const closed = await getClosedShop();
  if (!closed) return null;
  const t = await getTranslations("Settings");
  return (
    <div className="mb-4">
      <p className="font-semibold">
        {t("deletedOn")}: <When at={addDays(dayOf(new Date(closed.business.closedAt!)), daysToReopen)} />
      </p>
      {closed.role === "owner" ? <ReopenButton /> : <p className="mt-2 text-soft">{t("reopenAsk")}</p>}
    </div>
  );
}
