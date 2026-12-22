/**
 * `pnpm live admin you@example.com` makes a login for the Corewell admin panel.
 * Its first password is written to a file on this PC and shown nowhere else.
 * The panel opens only after that person turns on two-step sign in.
 */
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { z } from "zod";
import { auth } from "@/server/auth/auth";
import { pool, poolFor } from "@/server/db/client";

const email = z.email().parse(process.argv[2]).toLowerCase();
if (email.endsWith("@demo.test")) throw new Error("Use a real email");

const admin = poolFor(process.env.DATABASE_ADMIN_URL);
const login = await auth.$context;
if (await login.internalAdapter.findUserByEmail(email)) throw new Error("This email already has a login");

const password = randomBytes(18).toString("base64url");
const person = await login.internalAdapter.createUser({ name: "Corewell Admin", email, emailVerified: true }, { method: "admin" });
await login.internalAdapter.linkAccount({ userId: person.id, accountId: person.id, providerId: "credential", password: await login.password.hash(password) });
await admin.query("update auth.users set is_platform_admin = true where id = $1", [person.id]);

const file = "admin credential.txt";
writeFileSync(file, `${email}\n${password}\n\nSign in, turn on two-step sign in, change this password, then delete this file.\n`);
console.log(`Ready. The password is in "${file}".`);
await Promise.all([pool.end(), admin.end()]);
