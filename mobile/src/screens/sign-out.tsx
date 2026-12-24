import { useEffect, useState } from "react";
import { useTranslations } from "use-intl";
import { watchOnline } from "~/lib/online";
import { useSession } from "~/lib/session";
import { Button } from "~/ui/button";
import { SignOutIcon } from "~/ui/icons";
import { Notice } from "~/ui/layout";

/** Signs out, unless there are bills on this phone that were not sent yet. */
export function SignOut() {
  const t = useTranslations("Common");
  const tOffline = useTranslations("Offline");
  const { signOut } = useSession();
  const [waiting, setWaiting] = useState(0);
  const [isLeaving, setLeaving] = useState(false);
  // With internet the bills go by themselves, so the message is no longer true.
  useEffect(() => watchOnline(() => setWaiting(0)), []);
  return (
    <>
      {waiting > 0 && <Notice tone="bad">{tOffline("signOutFirst", { count: waiting })}</Notice>}
      <Button
        look="quiet"
        icon={SignOutIcon}
        label={t("signOut")}
        disabled={isLeaving}
        onPress={async () => {
          setLeaving(true);
          setWaiting(await signOut());
          setLeaving(false);
        }}
      />
    </>
  );
}
