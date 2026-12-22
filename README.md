# Tarazu (ترازو)

Shop software for Pakistan. A product of Corewell Systems.

Read [rules.md](rules.md) first, then the plan in [docs/SPEC.md](docs/SPEC.md). Demo logins are in [docs/DEMO.md](docs/DEMO.md).

## Run it

```bash
pnpm install
pnpm dev
```

To try the real, faster version, including selling without internet:

```bash
pnpm build
pnpm start
```

If PowerShell says "running scripts is disabled", write `pnpm.cmd` instead of `pnpm`, such as `pnpm.cmd start`.

| Address | What it is |
|---|---|
| http://localhost:3000 | Front page in English. Urdu is at `/ur` |
| http://localhost:3000/login | Sign in with a demo login |
| http://localhost:3000/admin | Corewell admin panel |
| http://localhost:3000/shop/demo-super-store | A shop's online store |
| http://localhost:3000/dev/mail | Emails the app would have sent. Only on this PC |
| http://localhost:3000/design | Logo, colours and buttons. Only with `pnpm dev` |

## Commands

| Command | Does |
|---|---|
| `pnpm check` | Lint, types and tests. Run before calling anything done |
| `pnpm test:db` | Tests every service against the Neon database. It makes test shops and deletes them again |
| `pnpm demo` | Deletes and makes the demo shops again. `pnpm demo --remove` only deletes them |
| `pnpm live <command>` | Runs `db:setup`, `db:migrate`, `demo` or `admin <email>` on the real site's database, from `.env.live` |
| `pnpm db:setup` | Creates the limited database roles. Needed once for each database |
| `pnpm db:generate` | Makes a migration after changing `src/server/db/schema/` |
| `pnpm db:migrate` | Applies migrations |

## Where things are

| Folder | Holds |
|---|---|
| `src/shared/money` | Every money calculation. Nothing else does money maths |
| `src/server/services` | All business rules, one file for each area. Pages and the API only call these |
| `src/messages` | Every text, with English and Urdu side by side |
| `drizzle` | Database tables, rules and views. Stock, balances, cost and accounts are worked out here |
| `tests/db` | Tests that use the database |

Private keys are in `.env.local`. [.env.example](.env.example) lists them.
