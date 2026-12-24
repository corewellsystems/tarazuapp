import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Makes the key that signs the app. Once, ever: a phone takes a new version only if it has the same key. */
const folder = join(import.meta.dirname, "../signing");
const keystore = join(folder, "tarazu.keystore");
if (existsSync(keystore)) throw new Error("There is a key already. A new one would lock every phone out of updates.");

mkdirSync(folder, { recursive: true });
const password = randomBytes(24).toString("hex");
writeFileSync(join(folder, "tarazu.properties"), `password=${password}\n`);
const keytool = join(process.env.JAVA_HOME ?? "", "bin", "keytool");
const about = ["-alias", "tarazu", "-keyalg", "RSA", "-keysize", "4096", "-validity", "18250", "-dname", "CN=Tarazu, O=Corewell Systems, C=PK"];
execFileSync(keytool, ["-genkeypair", "-keystore", keystore, "-storetype", "PKCS12", "-storepass:env", "KEY_PASSWORD", ...about], {
  env: { ...process.env, KEY_PASSWORD: password },
  stdio: ["ignore", "ignore", "inherit"],
});
console.log("The key is in mobile/signing. Keep a second copy of that folder somewhere safe.");
