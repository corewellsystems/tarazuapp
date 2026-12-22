import { getTranslations } from "next-intl/server";
import { SignOutButton } from "@/components/app/sign-out-button";
import { AuthShell } from "@/components/auth/auth-shell";

const reasons = ["suspended", "seat_locked", "no_branch"] as const;

/** Shown when a login works but the shop cannot be opened. */
export default async function BlockedPage({ params }: PageProps<"/blocked/[code]">) {
  const { code } = await params;
  const reason = reasons.find((one) => one === code) ?? "suspended";
  const t = await getTranslations("Errors");
  return (
    <AuthShell title={t(reason)}>
      <SignOutButton />
    </AuthShell>
  );
}
