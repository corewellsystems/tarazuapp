import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { messages } from "./language";

/** The shop's own lock on the app. It uses the phone's fingerprint or PIN, and we never see either. */
export const isLockOn = () => SecureStore.getItem("lock") === "on";

export async function openLock(): Promise<boolean> {
  // Without any PIN on the phone there is nothing to ask for.
  if ((await LocalAuthentication.getEnrolledLevelAsync()) === LocalAuthentication.SecurityLevel.NONE) return true;
  return (await LocalAuthentication.authenticateAsync({ promptMessage: messages.Phone.unlock, cancelLabel: messages.Common.goBack })).success;
}

/** Turning it on or off asks for the fingerprint first. "missing" when the phone has none. */
export async function setLock(on: boolean): Promise<"done" | "missing" | "refused"> {
  if ((await LocalAuthentication.getEnrolledLevelAsync()) === LocalAuthentication.SecurityLevel.NONE) return "missing";
  if (!(await openLock())) return "refused";
  SecureStore.setItem("lock", on ? "on" : "off");
  return "done";
}
