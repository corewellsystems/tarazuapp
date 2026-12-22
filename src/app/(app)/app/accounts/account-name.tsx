import { useTranslations } from "next-intl";
import Link from "next/link";
import type { BuiltInAccount } from "@/server/services/accounts";

type AccountNameProps = { account: string; name: string | null };

/** Accounts the app changes by itself have no list of entries to open. */
const workedOut = ["depreciation", "depreciation_total", "assets", "asset_sale", "receivables", "payables", "profit_so_far"];

export function AccountName({ account, name }: AccountNameProps) {
  const t = useTranslations("Accounts");
  return <>{name ?? t(`account_${account as BuiltInAccount}`)}</>;
}

/** The name, as a link to every entry of that account. */
export function AccountLink({ account, name }: AccountNameProps) {
  if (workedOut.includes(account)) return <AccountName account={account} name={name} />;
  return (
    <Link href={`/app/accounts/ledger?account=${encodeURIComponent(account)}`} className="underline-offset-4 hover:underline">
      <AccountName account={account} name={name} />
    </Link>
  );
}
