import type { ErrorBoundaryProps } from "expo-router";
import { useTranslations } from "use-intl";
import { forgetAnswers } from "~/lib/device";
import { useSession } from "~/lib/session";
import { Button } from "~/ui/button";
import { ErrorNote, Page, TopBar } from "~/ui/layout";

/** Instead of a screen that could not be shown. An old answer kept on this phone may be the cause, so those go first. */
export function Broken({ retry }: ErrorBoundaryProps) {
  const t = useTranslations("Common");
  const { load } = useSession();

  async function tryAgain() {
    forgetAnswers();
    await load();
    await retry();
  }

  return (
    <>
      <TopBar title="Tarazu" />
      <Page>
        <ErrorNote error={{ code: "unexpected" }} />
        <Button look="main" label={t("tryAgain")} onPress={() => void tryAgain()} />
      </Page>
    </>
  );
}
