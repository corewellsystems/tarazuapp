# Tarazu: Project Rules

Read this file before any work. These rules apply to every person and every AI session on this project.
Set by Ammar on 2026-12-19. The full system plan is in [docs/SPEC.md](docs/SPEC.md).

---

## 1. Work stays local

- All code, notes and documents stay in this folder on this PC (`E:\Main\pos_system`).
- No cloud sessions and no remote agents until Ammar says so.
- Three things leave this PC: the Neon database, the code on GitHub, and the live site, which Ammar deploys himself on Vercel (set 2026-12-22).

## 2. Accounts

- If GitHub is ever used, it is **only** Ammar Kamran's account: **`AmmarKamran2005`**.
- **Never** use a Medocs AI account or service, for anything (GitHub, Neon, Vercel, email).
- The same ban covers Variantage accounts, as in the Edu System project.
- The code's home on GitHub is `corewellsystems/tarazuapp`. It is private, has one branch, `main`, and is pushed only as `AmmarKamran2005` (started 2026-12-22).
- Before any remote action, check which account is active and say its name. If it is the wrong one, stop.

**Logged in on this PC (checked 2026-12-22):**

| Tool | Account | Use it? |
|---|---|---|
| GitHub CLI `gh` | `AmmarKamran2005` is the active one. `medocsai` and `variantage-inc` are also logged in | Only `AmmarKamran2005`. This folder's git remote names it, so check with `gh auth status` before a push |
| Neon CLI `neon` | Default profile is `vizo.com.pk`, a client in the Agency files | No. Not needed |

**The database** is in the Neon account of the Corewell Systems Gmail. Project `red-wind-91341173`, branch `br-blue-bird-bilddmfe`. The app reaches it only through `.env.local`.

## 3. No universal `.md`

- No rule, note or memory from this project is saved in a global or universal `.md` file, or in any AI tool's global memory.
- Every `.md` file for this project lives inside this folder.

## 4. Simple, clean code

- Simple over clever. A new developer should understand a file on the first read.
- One file, one job. Clear names. No abstraction until it is needed twice.
- No dead code, no commented-out code, no unused packages.
- Break big features into small steps and finish one before starting the next.

## 5. One place for money

This is the most important technical rule.

- Every money calculation lives in **one shared module** (`src/shared/money`). Line total, discount, tax, round-off, bill total, change, balance and profit each have **one** function there.
- The sale screen, receipt, invoice, API, reports and the future mobile app all call that same function. No screen or query does its own money maths.
- Every receipt and bill uses **one** shared receipt component. Thermal, A4 and WhatsApp are layouts of it, not copies.
- Money is stored as whole numbers in **paisa**, never as decimals. `Rs 10.50` is stored as `1050`.
- Every function in the money module has tests. If a money test fails, nothing else continues.

## 6. Compute, never store

Stock and balances are always calculated from the real records. They are never kept in a column that can go wrong.

- Stock = opening + purchases + sale returns + transfers in − sales − purchase returns − transfers out ± adjustments.
- Khata balance = opening + credit bills − payments − returns.
- Cost and profit = worked out from purchases, so a purchase entered late corrects the profit by itself.
- There is no `stock`, `balance` or `profit` column anywhere.
- A saved bill is never silently changed or deleted. "Edit" cancels the old bill and makes a new linked one, so history is always complete.

## 7. Credentials

- Real keys and the database URL go in `.env.local`. They are never written inside code.
- **Demo** logins and test keys may be written in a local `.md` file so testing is easy. Ammar has allowed this.
- If this project ever goes to GitHub, every `.md` file with credentials is removed or ignored **first**, and any exposed key is changed.

## 8. Security is part of every feature

- Every business sees only its own data. The database itself enforces this, not only the code.
- Permissions and plan limits are always checked on the server. Hiding a button is not security.
- Every input is validated on the server.
- Every money-related change records who did it and when.

## 9. Product rules

- **Pakistan first:** currency PKR, time Pakistan Time (PKT), date format `19 Dec 2026`.
- **English and Urdu together.** A screen is not finished until both languages work, including right-to-left layout. No text is written directly inside a component.
- **Easy for a shopkeeper.** One main action per screen, big buttons, everyday shop words. If it needs explaining, simplify it.
- **Must not look AI-generated.** No purple gradients, glowing cards, emoji icons or filler text.
- **Honest marketing.** Never invent client counts, reviews or numbers on the landing page.
- "Powered by Corewell Systems" with its logo appears on the landing page, login screen, app footer and receipts.

## 10. Way of working

- Ammar decides product, price, name and scope. Technical decisions are made by the developer and written in the spec.
- Short answers. One final solution, not a list of options.
- No Docker.
- "Done" means it was run and checked, not only written. If something was not tested, say so.
- Ammar approved the decisions in section 15 of the spec on 2026-12-19. The name is final: **Tarazu** (ترازو), `tarazuapp.com`.
