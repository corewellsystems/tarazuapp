"use client";

import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { TwoFactor } from "@/components/auth/two-factor";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Badge, Panel } from "@/components/ui/layout";
import { useToast } from "@/components/ui/toast";
import { When } from "@/components/ui/when";
import { authClient } from "@/lib/auth-client";
import { authErrorCode } from "@/logic/auth-errors";

type Device = { id: string; token: string; browser: string; lastUsed: string; isThisOne: boolean };
type AccountSettingsProps = { user: { name: string; email: string }; hasTwoFactor: boolean; devices: Device[] };

export function AccountSettings({ user, hasTwoFactor, devices }: AccountSettingsProps) {
  const t = useTranslations("Settings");
  const router = useRouter();
  const isStaff = user.email.endsWith(".invalid");

  async function signOut(work: Promise<unknown>) {
    await work;
    router.refresh();
  }

  return (
    <>
      <Panel title={t("account")} className="max-w-2xl">
        <div className="p-5">
          <p className="font-semibold">{user.name}</p>
          <p dir="ltr" className="text-soft rtl:text-end">
            {isStaff ? user.email.split("@")[0] : user.email}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ChangePassword />
          </div>
        </div>
      </Panel>

      {!isStaff && (
        <Panel title={t("safety")} className="max-w-2xl">
          <ul className="space-y-2.5 p-5">
            <SafetyPoint>{t("safeEmail")}</SafetyPoint>
            <SafetyPoint>{t("safePassword")}</SafetyPoint>
            <SafetyPoint isMissing={!hasTwoFactor}>{t(hasTwoFactor ? "twoFactorOn" : "safeTwoFactorOff")}</SafetyPoint>
          </ul>
        </Panel>
      )}

      {!isStaff && <TwoFactor isOn={hasTwoFactor} />}

      <Panel
        title={t("devices")}
        className="max-w-2xl"
        action={
          devices.length > 1 && (
            <Button size="small" onClick={() => signOut(authClient.revokeOtherSessions())}>
              {t("signOutOthers")}
            </Button>
          )
        }
      >
        <ul className="divide-y divide-line">
          {devices.map((device) => (
            <li key={device.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <span>
                {device.browser}
                <span className="block text-sm text-soft">
                  <When at={device.lastUsed} time />
                </span>
              </span>
              {device.isThisOne ? (
                <Badge tone="good">{t("thisOne")}</Badge>
              ) : (
                <Button size="small" onClick={() => signOut(authClient.revokeSession({ token: device.token }))}>
                  {t("signOutDevice")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

function ChangePassword() {
  const t = useTranslations("Settings");
  const tAccount = useTranslations("Account");
  const toast = useToast();
  const [open, setOpen] = useState(false);

  async function change({ current, next }: Record<string, string>) {
    const { error } = await authClient.changePassword({ currentPassword: current!, newPassword: next!, revokeOtherSessions: true });
    if (error) return authErrorCode(error);
    setOpen(false);
    toast(t("passwordChanged"));
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>{t("changePassword")}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("changePassword")}>
        <AuthForm submitLabel={t("changePassword")} onSubmit={change}>
          <div className="space-y-4">
            <Field label={tAccount("currentPassword")} name="current" type="password" required dir="ltr" autoComplete="current-password" />
            <Field label={tAccount("newPassword")} hint={tAccount("passwordHint")} name="next" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
          </div>
        </AuthForm>
      </Dialog>
    </>
  );
}

function SafetyPoint({ isMissing = false, children }: { isMissing?: boolean; children: React.ReactNode }) {
  const Icon = isMissing ? WarningCircleIcon : CheckCircleIcon;
  return (
    <li className="flex gap-2.5">
      <Icon size={22} weight="fill" className={`mt-0.5 shrink-0 ${isMissing ? "text-ink" : "text-paid"}`} />
      {children}
    </li>
  );
}
