import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Makes the app that is given to shops: apk/tarazu-<version>.apk */
const root = join(import.meta.dirname, "..");
const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
if (!existsSync(join(root, "signing/tarazu.keystore"))) throw new Error("No key yet. Run: pnpm new-key");

function run(command, folder) {
  const { status } = spawnSync(command, { cwd: folder, stdio: "inherit", shell: true });
  if (status !== 0) process.exit(status ?? 1);
}
run("pnpm receipt-css", root);
run("npx expo prebuild --platform android --clean --no-install", root);
// These two kinds of processor are in every Android phone sold in the last ten years.
run(`${process.platform === "win32" ? ".\\gradlew.bat" : "./gradlew"} assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a`, join(root, "android"));

mkdirSync(join(root, "apk"), { recursive: true });
const finished = join(root, "apk", `tarazu-${version}.apk`);
copyFileSync(join(root, "android/app/build/outputs/apk/release/app-release.apk"), finished);
console.log(`Ready: ${finished}`);
