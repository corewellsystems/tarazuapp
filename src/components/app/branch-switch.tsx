"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useShop } from "./shop";

const oneYear = 60 * 60 * 24 * 365;

export function remember(cookie: "branch" | "counter", id: string) {
  document.cookie = `${cookie}=${id}; path=/; max-age=${oneYear}; samesite=lax`;
}

/** Changes which branch this device is working in. Hidden when there is only one. */
export function BranchSwitch() {
  const t = useTranslations("Common");
  const router = useRouter();
  const { branch, branches } = useShop();
  if (branches.length < 2) return null;

  return (
    <select
      aria-label={t("branch")}
      value={branch.id}
      onChange={(event) => {
        remember("branch", event.target.value);
        router.refresh();
      }}
      className="min-h-10 max-w-44 rounded-xl border border-line-strong bg-surface px-3 text-sm font-medium"
    >
      {branches.map((one) => (
        <option key={one.id} value={one.id}>
          {one.name}
        </option>
      ))}
    </select>
  );
}
