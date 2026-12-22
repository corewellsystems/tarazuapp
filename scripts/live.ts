/**
 * `pnpm live demo` runs one of our commands on the real site's database, from
 * .env.live, instead of this PC's. The others are db:setup, db:migrate and admin.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const allowed = ["db:setup", "db:migrate", "demo", "admin"];
const [command, ...rest] = process.argv.slice(2);
if (!command || !allowed.includes(command)) throw new Error(`Use one of: ${allowed.join(", ")}`);
if (!rest.every((word) => /^[\w@.+-]+$/.test(word))) throw new Error("Only plain words, please");

const local = parseEnv(readFileSync(".env.local", "utf8"));
const live = parseEnv(readFileSync(".env.live", "utf8"));

// A missing line would quietly fall back to this PC's own value, so stop instead.
const missing = Object.keys(local).filter((name) => !live[name]);
if (missing.length > 0) throw new Error(`.env.live has no ${missing.join(", ")}`);
if (live.LOCAL_TEST !== "no") throw new Error("LOCAL_TEST must be no in .env.live");
const databases = ["DATABASE_URL", "DATABASE_PLATFORM_URL", "DATABASE_ADMIN_URL"];
if (databases.some((name) => live[name] === local[name])) throw new Error(".env.live points at this PC's test database");

console.log(`Live site, ${new URL(live.DATABASE_ADMIN_URL!).hostname}: ${command}`);
const done = spawnSync("pnpm", [command, ...rest], { env: { ...process.env, ...live, NODE_ENV: "production" }, stdio: "inherit", shell: true });
process.exit(done.status ?? 1);
