import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useTranslations } from "use-intl";
import { confirmAppCode, confirmBackupCode, signIn } from "~/lib/login";
import { useSession } from "~/lib/session";
import { Button } from "~/ui/button";
import { Field, PasswordField } from "~/ui/field";
import { ErrorNote } from "~/ui/layout";
import { T } from "~/ui/text";
import { Shell } from "~/screens/shell";

/** Owners use an email, staff use a username. One box takes both. */
export default function LoginScreen() {
  const t = useTranslations("Account");
  const router = useRouter();
  const { enter } = useSession();
  const [who, setWho] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"password" | "appCode" | "backupCode">("password");
  const [isWaiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openPage = (path: string) => router.push({ pathname: "/page", params: { path } });

  async function submit() {
    setWaiting(true);
    setError(null);
    const answer = step === "appCode" ? await confirmAppCode(code) : step === "backupCode" ? await confirmBackupCode(code) : await signIn(who, password);
    if ("token" in answer) await enter(answer);
    else if ("needsCode" in answer) setStep("appCode");
    else if ("needsEmail" in answer) openPage(`/verify?email=${encodeURIComponent(answer.needsEmail)}`);
    else setError(answer.error);
    setWaiting(false);
  }

  if (step === "appCode") {
    return (
      <Shell title={t("twoFactorTitle")}>
        <T tone="soft">{t("twoFactorText")}</T>
        <Field label={t("code")} value={code} onChangeText={setCode} isLtr keyboardType="number-pad" maxLength={6} autoFocus autoComplete="one-time-code" onSubmitEditing={submit} />
        <ErrorNote error={error ? { code: error } : null} />
        <Button look="main" big label={t("confirm")} disabled={isWaiting || code.trim().length !== 6} onPress={submit} />
        <Button
          look="quiet"
          label={t("lostPhone")}
          onPress={() => {
            setStep("backupCode");
            setCode("");
            setError(null);
          }}
        />
      </Shell>
    );
  }

  if (step === "backupCode") {
    return (
      <Shell title={t("backupCode")}>
        <T tone="soft">{t("backupCodeText")}</T>
        <Field key={step} label={t("backupCode")} value={code} onChangeText={setCode} isLtr autoCapitalize="none" autoCorrect={false} autoFocus onSubmitEditing={submit} />
        <ErrorNote error={error ? { code: error } : null} />
        <Button look="main" big label={t("confirm")} disabled={isWaiting || !code.trim()} onPress={submit} />
      </Shell>
    );
  }

  return (
    <Shell title={t("signInTitle")}>
      <Field label={t("emailOrUsername")} value={who} onChangeText={setWho} isLtr autoCapitalize="none" autoCorrect={false} autoComplete="username" keyboardType="email-address" returnKeyType="next" />
      <PasswordField label={t("password")} value={password} onChangeText={setPassword} autoComplete="current-password" returnKeyType="go" onSubmitEditing={submit} />
      <ErrorNote error={error ? { code: error } : null} />
      <Button look="main" big label={t("signIn")} disabled={isWaiting || !who.trim() || !password} onPress={submit} />
      <Button look="quiet" label={t("forgot")} onPress={() => openPage("/forgot")} />
      <View style={{ gap: 8, marginTop: 8 }}>
        <T center tone="soft">
          {t("noAccount")}
        </T>
        <Button label={t("signUp")} onPress={() => openPage("/signup")} />
      </View>
    </Shell>
  );
}
