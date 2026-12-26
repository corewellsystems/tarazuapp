# Tarazu (ترازو): System Spec

A multi-tenant retail POS for Pakistan. A product of Corewell Systems.

| | |
|---|---|
| Status | Plan approved by Ammar on 2026-12-19. Phases 0 to 7 are built and run on this PC. Waiting for his review. Section 16 says what is still missing before launch |
| Date | 2026-12-20 |
| Rules | [../rules.md](../rules.md) |
| Name | **Tarazu**, in Urdu **ترازو** (a weighing scale). Final, decided by Ammar on 2026-12-19 |
| Domain | `tarazuapp.com` |
| AI feature | Ask Tarazu AI |

---

## 1. What we are building

One simple system where a shopkeeper makes bills, tracks stock, keeps customer and supplier khata, and sees profit. It must work for two people:

1. **The register shopkeeper.** Keeps hisab in a paper register today. Needs big buttons, Urdu, and nothing to learn.
2. **The growing retail business.** Several staff and branches. Needs permissions, transfers, accounts and reports.

Both use the same system. The menu shows only what the plan and the person's role allow, so Basic is naturally simple. There is no separate "simple mode" to build or maintain.

---

## 2. What we learned from the reference

Studied on 2026-12-19: the [website](https://onlinesolutions.pk/), its [signup page](https://onlinesolutions.pk/add-your-business), and the 8 videos on the [YouTube channel](https://www.youtube.com/@OnlineSolutions2024). For the videos we read titles, descriptions and preview frames. We did not watch them in full or log in to the system.

**Their plans**

| Plan | Price per month | Users |
|---|---|---|
| Starter | Rs 1,000 | 2 |
| Business | Rs 2,500 | 10 |
| Pro | Rs 5,000 | Unlimited, online store included |
| Online store add-on | Rs 2,000 | |

14-day trial, no card. Payment is by bank transfer or EasyPaisa, with a screenshot sent on WhatsApp and approved by hand.

**Their modules:** items, stock, purchase and purchase return, suppliers, customers, invoices, online orders, online store, expenses, other income, journal, payroll, assets, ledgers, reports, settings, billing.

**Good ideas to keep**
- Supplier and customer advance, which is used automatically on the next bill.
- Opening stock and opening balance, for a shop that is already running.
- Credit days with a due date.
- Excel import of items.
- More than one unit per item, such as piece and carton.
- A numbered "first steps" path: items, suppliers, purchase, customers, first sale.
- Keys `F8` to save and `F9` to save and print.

**Where we will be better**

| Their weakness | Ours |
|---|---|
| No Urdu seen on the site or in the screens | Full English and Urdu, one tap |
| A sale needs an item form, then a second "Confirm Invoice" window with about 12 fields | One screen. Scan, then one button |
| Offline needs a separate Windows app | Same app keeps selling offline (phase 6) |
| Crowded tables, many small coloured buttons | One main action per screen |
| A general "AI Help" button | Ask Tarazu AI answers from the shop's own data (later) |

**Other competitors** (from product listings, not verified by us). Urdu alone is not unique: [AI Munshi](https://www.getapp.com/all-software/a/ai-munshi/) is listed as Urdu-first and offline at about Rs 1,500 to 2,000 a month, and [Tijarah POS](https://www.producthunt.com/products/tijarah-pos) has an Urdu interface. [HysabOne](https://hysabone.com/pos-software-pakistan/) lists plans from Rs 6,563 a month. Our edge has to be speed and simplicity at the counter.

**Closest competitor: [PakkaHisaab](https://pakkahisaab.com/pricing)** (its home and pricing pages read on 2026-12-19). Almost the same product as ours: Urdu and English, POS, stock, khata, WhatsApp reminders, staff permissions, stock transfer, Excel import and an Android app.

| Their plan | Price per month | Shops |
|---|---|---|
| Khata | Free forever | 1 |
| Business | Rs 1,999 | 1, up to 1,000 products |
| Business Plus | Rs 2,499 | 3, up to 3,000 products |
| Business Pro | Rs 3,499 launch offer, then Rs 4,999 | 5, unlimited products, online store |

What this means for us:
- Our suggested prices are lower, and our 14-day trial is longer than their 7 days.
- Their free khata is a strong hook. We have no free plan, so the trial has to prove itself quickly.
- They track IMEI numbers for mobile shops. We need the same if mobile shops are an early target.
- Their pages we read do not mention offline selling, full accounts or payroll. These can set us apart.

**[Online Hisaab](https://online-hisaab.com/)** (pages and images read on 2026-12-19). This is a different product: their team does the bookkeeping by hand from WhatsApp messages, and the owner only views reports. Plans are Rs 19,999 and Rs 44,999 a month. Its pages mention no POS or stock, so it is not a price comparison for us. Its landing page is still useful:

| Learn from it | Avoid |
|---|---|
| Opens with the shopkeeper's own problems: lost register, forgotten udhaar, unknown profit | Plan limits differ between its two pages (200 transactions on one, 75 on the other) |
| Simple everyday Roman Urdu | No real screen of the product, no demo, no video |
| "Free trial, no credit card" repeated beside every button | Claims without proof, such as "99.9% Data Secure" |
| WhatsApp button always in reach | No Urdu script and no English |
| Separate search pages, such as "kiryana store hisab" and "udhar ka hisab" | A pop-up that interrupts the visitor |

We copy ideas and features. We do not copy their text, images, design or code.

---

## 3. Tech decisions

| Part | Choice | Why |
|---|---|---|
| App | **Next.js 16** (App Router), React 19, TypeScript | One project for landing page, app and API. Good SEO |
| Backend | **Next.js Route Handlers** at `/api/v1` | No second server to run. Nest or Express is not needed |
| Database | **Neon PostgreSQL** | As asked |
| Database access | **Drizzle ORM** with the `pg` driver | Simple, typed, close to SQL |
| Login | **Better Auth** | Data stays in our database. Supports web cookies, mobile tokens, usernames, 2FA and bot check |
| Validation | **Zod** | One schema used by form, API and mobile app |
| Styling | **Tailwind CSS 4** with our own components | Own look, not a template look |
| Languages | **next-intl** | English and Urdu with right-to-left |
| Bot check | **Cloudflare Turnstile** | Free and usually invisible to the user |
| Tests | **Vitest** | Money, data separation, and every service against the real database. Screens are checked by hand in the browser |
| Mobile app | **Expo (React Native)**, Android | Uses our money module, texts and receipt. See [MOBILE.md](MOBILE.md) |

Exact versions are pinned in `package.json`. TypeScript stays on 6.0 for now, because the Next.js lint tools do not support 7 yet.

### Folder layout

```
src/
  app/
    (en)/ and (ur)/     Landing page, the Android app's page, terms and privacy, in English and under /ur
    (app)/(auth)/       Sign up, login, verify, reset
    (app)/app/          The POS itself
    (app)/admin/        Corewell admin panel
    (shop)/shop/        A shop's own online store
    api/v1/             The API used by web and mobile
    api/public/         Orders and pictures of the online store, without a login
  server/
    services/           All business logic, one file per area
    db/                 Schema, views, migrations
    auth/               Login and permissions
  logic/                What a screen decides (a bill, a payment, a form), used by the website and the app
  shared/               No Next.js or React code, so mobile can reuse it
    money/              The only place money is calculated
    plans.ts            The only place plan limits are written
  components/
    receipt/            The only receipt component
    ui/                 Buttons, inputs, tables
  messages/             Every text, with English and Urdu side by side
scripts/demo/           Makes the demo shops
mobile/                 The Android app, with its own packages
```

### One server for the website and the app

- Business logic lives only in `server/services`. The API is a thin layer over it.
- Every write from the web goes through the same `/api/v1` that the app uses. No logic is hidden in Server Actions, because an app cannot call them.
- Web sends a secure cookie, mobile sends a bearer token. Both lead to the same permission check.
- Errors have fixed codes, so each app shows its own English or Urdu message.
- Every input has one Zod schema in its service. The app reads the types of our own code, so a separate API description is not needed.
- Phones keep old versions for months. In `/api/v1` we only add, and never remove or rename a field.
- **No double bills.** The device creates each bill's ID and sends it with the request. If the internet drops and the app retries, the server returns the same bill.

iPhone users keep the website, which works in a phone browser and can be added to the home screen.

---

## 4. Businesses, branches and users

```
Business (one subscription, one owner)
 └── Branch (own stock, own cash)
      └── Counter (own bill numbers, own cash drawer)
```

- Items, prices, customers and suppliers belong to the **business**, so every branch shares them.
- Stock, sales, purchases and cash belong to a **branch**.
- The owner switches branch from the top bar, or picks "All branches" for reports.
- Staff see only the branches they are given.
- A Basic user never sees the word "branch". One is created silently at sign-up.

### Roles

| Role | Can do |
|---|---|
| Owner | Everything, including plan and billing |
| Manager | Everything in their branches except billing and deleting staff |
| Cashier | Sell, take payments, open and close their register. Cannot see cost, profit or reports |
| Custom (Pro) | Owner ticks each permission |

Staff do not need an email. The owner creates a username and password for them.

---

## 5. Plans, trial and locks

### Multi-location suggestion

Allow 2 branches on Mid and 5 on Pro, and include stock transfer on both. A second branch is of little use if stock cannot be moved to it.

| | Basic | Mid | Pro |
|---|---|---|---|
| **Users** | 1 | 2 | 10 |
| **Branches** | 1 | 2 | 5 |
| Sale, returns, udhaar, receipts | Yes | Yes | Yes |
| Purchase, suppliers, payments | Yes | Yes | Yes |
| Items, stock, barcode labels, Excel import | Yes | Yes | Yes |
| Customer and supplier khata, WhatsApp reminder | Yes | Yes | Yes |
| Expenses and daily register | Yes | Yes | Yes |
| Reports | Main 10 | All | All |
| Data export | Yes | Yes | Yes |
| English and Urdu | Yes | Yes | Yes |
| Staff roles | Locked | Yes | Yes, with custom roles |
| Stock transfer between branches | Locked | Yes | Yes |
| Retail and wholesale price lists | Locked | Yes | Yes |
| Full accounts: trial balance, balance sheet, cash flow | Locked | Locked | Yes |
| Staff attendance, advances, payroll | Locked | Locked | Yes |
| Salesman, booker and load form | Locked | Locked | Yes |
| Fixed assets | Locked | Locked | Yes |
| Online store | Locked | Locked | Yes |
| Activity log | Locked | Locked | Yes |
| Ask Tarazu AI: how to use the system | Yes | Yes | Yes |
| Ask Tarazu AI: questions about my business | Locked | Locked | Yes |

Ask Tarazu AI shows "Coming soon", not a lock, until its backend exists.

**How a lock looks:** the menu item stays visible with a small lock. Tapping it shows what it does, one picture, and "Upgrade". The server also refuses the request, so it cannot be bypassed.

### Price suggestion

Users are limited more tightly than the reference (they give 2 users for Rs 1,000 and 10 for Rs 2,500), so the price should be clearly lower.

| | Basic | Mid | Pro |
|---|---|---|---|
| Monthly | Rs 799 | Rs 1,499 | Rs 2,999 |
| Yearly (2 months free) | Rs 7,990 | Rs 14,990 | Rs 29,990 |

This is a starting point, not a cost calculation. Ammar decides.

**The Android app is an extra** (Ammar, 2026-12-24): Rs 300 a month or Rs 3,000 a year, on top of any plan. One price for the shop, not for each phone. The free trial has it. All prices are written only in `src/shared/plans.ts`.

- It can be bought together with a plan, or alone while a plan is running. It has its own days: a new month starts when the old one ends.
- Without it the server refuses the app (`app_locked`), and the shop still opens in any browser. Bills that wait on a phone are still taken.
- The admin panel shows it on each payment, and "Give days" can give it too.

### Trial and expiry

- 14 days, all Pro features, no card. One trial per verified contact.
- A quiet countdown shows in the top bar for the last 5 days.
- The owner gets an email 3 days before a trial or plan ends, and one more when it has ended. Vercel starts this every day at 10 in the morning (`vercel.json`). Nobody is reminded while their payment is being checked.
- **After expiry the account is read-only.** The shopkeeper can log in, see everything, print and export, but cannot add a sale, purchase or payment. Nothing is deleted.
- Moving to a smaller plan never deletes data. Extra users and branches become inactive, and the owner picks which stay active.

### Paying for the plan (version 1)

1. The owner picks a plan and sees the bank details with a QR code (Easypaisa and JazzCash too, if they are set).
2. They upload the payment screenshot inside the app. Corewell gets an email, at the address set in the admin panel (at most 3 a day from one shop). The shop gets one too, saying that we are checking it.
3. Corewell approves it in the admin panel and the plan starts at once. The owner is told by email, also when a payment is refused.

An online payment gateway can be added later without changing this design.

---

## 6. Features

### Version 1 (phases 1 to 5)

**Sale**
- One screen: scan or search, cart, total, pay.
- USB barcode scanner, phone camera, or tapping item tiles.
- Cash, bank, card, Easypaisa, JazzCash, or split between them.
- Udhaar: pick a customer, take part payment, the rest goes to khata.
- Discount by rupee or percent, on an item or the whole bill.
- Hold a bill and bring it back. Delivery charges. Optional sales tax.
- Return against the original bill, never more than was sold.
- Receipt on 80mm, 58mm and A4, or shared on WhatsApp.

**Purchase:** bill from supplier, extra charges such as freight, part payment, advance, return, and due date.

**Items and stock:** categories, brands, barcodes, piece and carton units, size and colour variants, weighted items (kg), low-stock alert, opening stock, stock count and adjustment with a reason, barcode label printing, Excel import and export.

**Khata:** one ledger for each customer and supplier, opening balance, advances, credit limit, due dates, printable statement, WhatsApp reminder.

**Money:** expenses by category, other income, payment methods, open and close register with short or excess.

**Reports:** daily summary, sales, sales by item, sales by customer, profit, stock in hand and its value, low stock, purchases, expenses, customer balances, supplier balances, payments, returns, discounts, cash book, slow-moving items, staff sales, branch comparison, item history, profit and loss.

**Account:** sign-up, login, staff, branches, plan and billing, language, receipt settings.

### Later phases

Offline selling, full accounts, payroll, salesman and load form, fixed assets, online store, AI backend, mobile app, FBR.

**About FBR.** POS integration is aimed mainly at Tier-1 (large) retailers: [11,376 were registered by April 2026](https://profit.pakistantoday.com.pk/2026/04/26/fbr-expands-pos-network-nearly-36000-retail-and-restaurant-outlets-now-linked). Our first customers are small shops, so it waits. The bill already stores the tax rate, tax amount and NTN, so it can be added later. We have not studied the FBR rules in detail. That must be done before building it.

---

## 7. Ease of use

**The test:** a shopkeeper who has only used a paper register makes their first bill without help.

| Task | Target |
|---|---|
| Cash sale with a scanner | Scan, then one key |
| Cash sale by touch | Tap items, then "Cash" |
| Udhaar sale | Two more taps: "Udhaar", then the customer |
| Receive a khata payment | 3 taps from home |
| Sign-up to first bill | Under 5 minutes |

**Home screen:** four large buttons, then today's numbers.

| Sale | Purchase | Khata | Expense |
|---|---|---|---|
| فروخت | خریداری | کھاتہ | خرچہ |

Below them: today's sales, cash in hand, udhaar to collect, and items running low.

**Principles**
- Everyday words: "Khata", not "Accounts receivable".
- Buttons at least 48px high, with an icon and a word together.
- Only the needed fields show. The rest sits under "More".
- Keyboard works everywhere: `F2` search, `F8` save, `F9` save and print, `Esc` back.
- A mistake can be undone or corrected. Error messages say what to do next.
- The sale screen keeps the item list on the device, so search is instant on slow internet.

**Look:** calm light background, one soft yellow for the main action, notices and brand panels, clear numbers, real shop photos on the landing page. No glowing cards, emoji icons or decorative charts. The logo is a weighing scale with a tick that folds out of one pan, and the name "tarazuapp" beside it (made by Ammar, 2026-12-24). The files are in [docs/brand](brand), and its shapes are in `src/lib/logo-shapes.ts`. The yellow is always light and fades from white (`cream-box` and `bg-cream-fade` in `src/app/globals.css`), with near-black text. The strong brass yellow is only in the logo, never on a button or a panel (Ammar, 2026-12-24). The sale screen uses the same scale: it sits level, and gets its tick, only when the bill is fully paid.

---

## 8. English, Urdu and Pakistan settings

- The switch `English | اردو` is always in the top bar. One tap changes the whole system, and it is remembered for each user.
- Urdu is fully right-to-left. Styles use start and end, never left and right, so one layout serves both.
- Urdu uses a Nastaliq font with taller line spacing. Numbers stay `0-9`, as on shop bills.
- Items can have an English and an Urdu name. Receipts can be English, Urdu or both.
- Receipts are printed as a page through the browser, because most thermal printers cannot print Urdu as raw text.
- PKR everywhere: `Rs 1,250`. Lakh-style commas (`Rs 1,25,000`) are a setting.
- The top bar always shows today's date and the time in Pakistan. It uses the device's own clock, so it also works without internet.
- Time is stored in UTC and shown in Pakistan Time. A "day" in every report is a Pakistan day.

---

## 9. Money and stock logic

### One money module

`src/shared/money` is the only place with money maths.

| Function | Does |
|---|---|
| `lineTotal` | Price × quantity − line discount |
| `billTotals` | Subtotal, discount, tax, charges, round-off, grand total |
| `settleBill` | Paid, change to return, balance to khata |
| `profit` | Sale − cost, with cost read from the `use_costs` view |
| `purchaseTotals` | A supplier's bill, with freight and discount shared across its items |
| `refundShare` | Money back for part of a line, exact to the paisa |
| `salaryFor` | Salary less absence, other deductions and advance |
| `depreciationAfter` | Value an asset has lost |
| `formatMoney` | Displays PKR the same way everywhere |

- Money is whole paisa and quantity is whole thousandths (1.5 kg = 1500), so there are no decimal errors.
- The screen uses `billTotals` to show the total. The server runs the same function again and saves **its own** result. A total sent by a browser is never trusted.
- Bills round to the nearest rupee by default, shown as a "Round off" line.

### Compute, never store

Stock and balances come from database views over the real records.

| View | Made from |
|---|---|
| `stock_movements` | Opening, purchases, sales, returns, transfers, adjustments |
| `party_ledger` | Opening, credit bills, payments, returns |
| `cash_book` | Every payment in and out |
| `use_costs` | Purchases matched to sales and losses, first in, first out |
| `ledger_entries` | The full accounts: two equal sides for every bill, purchase, payment and salary slip |
| `staff_advances` | What each worker still owes |

- "Stock in hand" is the sum of `stock_movements`. "Khata balance" is the sum of `party_ledger`. Every screen and report reads these same views.
- The **sale price** is saved on the bill line, because it was agreed with the customer and exists nowhere else.
- The **cost is not saved**, because it can be worked out from purchases. Cost is first in, first out: the first piece bought is the first piece sold.
- So if a shop sells first and enters the purchase later, profit corrects itself. Until then the report says "cost not entered yet" and never shows a false profit.
- A return is counted on the day of its bill, in every report and in the accounts, so that day's profit is the true one.
- If a very large shop ever becomes slow, we add a nightly total that can be deleted and rebuilt at any time. It is never the source of truth.

### Corrections

- A saved bill is never changed or deleted. "Edit" cancels it and makes a new linked bill. The user just sees "Edit".
- Selling more than the stock is allowed with a warning, because shops often sell before entering the purchase. The line turns red, and the sale screen asks "Sell anyway?" before saving. An item that already shows zero only turns red, so a shop that does not enter its stock is not asked at every sale. The owner can block it fully in Settings, Shop and receipt.

---

## 10. Database

Every shop table has `business_id`. IDs are UUIDv7, created by the device. The ID itself stops a retry from saving twice, so no separate table is needed for that.

| Area | Tables |
|---|---|
| Login | `users`, `sessions`, `accounts`, `verifications`, `two_factors`, `rate_limits`, in their own `auth` schema |
| Business | `businesses`, `branches`, `counters`, `memberships` |
| Plan | `subscriptions`, `subscription_payments`, `platform_settings` |
| Items | `items`, `item_packs`, `barcodes`, `categories`, `brands`, `price_lists`, `list_prices` |
| People | `parties` (customer, supplier or both) |
| Sale | `sales`, `sale_items`, `sale_returns`, `sale_return_items`, `held_sales` |
| Purchase | `purchases`, `purchase_items`, `purchase_returns`, `purchase_return_items` |
| Stock | `stock_adjustments`, `stock_transfers` and their item tables |
| Money | `payments`, `payment_methods`, `money_categories`, `register_shifts`, `assets` |
| Accounts | `custom_accounts`, `journal_entries`, `journal_lines` |
| Staff | `employees`, `attendance`, `payslips` |
| Delivery | `bookings`, `booking_items`, `loads` |
| Online store | `stores`, `store_customers`, `online_orders`, `online_order_items` |
| Safety | `audit_log` |

- **`payments` holds every rupee in and out**, linked to a sale, purchase, khata, expense or other income. The cash drawer, khata and cash book all read from it.
- **The plan is computed too.** The trial is a 14-day row in `subscriptions`, and each approved payment adds another. The current plan is the row that covers today.
- Bill numbers run per counter (`A1-000123`), so counters never clash, even offline later.
- A size or colour variant is an ordinary item linked to its main item, so stock and barcodes work the same for all.
- Opening stock is saved as a stock adjustment with the reason "opening".

---

## 11. Security

**Data separation, three layers**
1. Login tells us who the person is and which business they belong to. The business ID is never taken from the request without checking it.
2. Every service checks role and plan before doing anything.
3. PostgreSQL Row Level Security blocks other businesses' rows even if our code has a bug.

Details that are easy to get wrong:
- The app connects with its own limited database role that cannot bypass Row Level Security. Roles created in the Neon console can bypass it, so this role is created with SQL.
- Views are created with `security_invoker`, otherwise they skip Row Level Security.
- The current business is set inside each database transaction, never on the connection. Neon shares connections between requests, so a setting left behind could show one shop's data to another.
- Permission checks live in the services, not in `proxy.ts`. The [Next.js team says Proxy is not an authorization boundary](https://nextjs.org/blog/december-2026-security-release).
- An automatic test opens shop A and tries to read, change and link to shop B's rows in every table and view. It fails if a new table or view has no protection.

**Login and bots**
- Turnstile, rate limits and a hidden trap field on sign-up, login and reset.
- Contact must be verified. Leaked passwords are refused. After 8 wrong tries in a minute, sign in waits.
- Secure, http-only cookies. The owner can see devices and log them out.
- 2FA is optional for owners and required for Corewell admins.

**General**
- All input validated on the server. Queries are parameterised.
- Strict security headers. Uploads are limited by type and size, and stored privately.
- Every bill, cancel, discount, price change and stock adjustment is written to an audit log that the app can add to but not edit.
- Package security updates are checked before each release.
- The owner can close the shop with the password. It can be brought back for 30 days, then a daily job deletes everything.
- Neon point-in-time restore. Our own separate backup is still to be set up before launch.

No system is impossible to hack. These layers make it hard and limit the damage if one fails.

---

## 12. Corewell admin panel

Needed to run the product, for Corewell only:

- List of businesses with plan, trial days left and last activity.
- Approve or reject a payment, extend a trial, change a plan, suspend an account.
- Sign-ups, active shops, and trials that became paid.
- It does **not** show a shop's sales, customers or khata. It uses a separate database role that cannot read those tables.

---

## 13. Landing page, demo and AI

### Landing page
- English at `/`, Urdu at `/ur`. Fast static pages with proper SEO tags, sitemap and FAQ data.
- Sections, in order:
  1. Headline, one real screen of the system, "Start free trial" and "No card needed".
  2. The shopkeeper's problems: lost register, forgotten udhaar, unknown profit, staff mistakes.
  3. How a sale works, in 3 steps, as a short real recording.
  4. Features, grouped as Sell, Stock, Khata and Reports.
  5. The same screen in English and Urdu.
  6. Plans.
  7. Questions: internet, phone, printer, data safety, what happens after the trial.
  8. Start free trial, with WhatsApp beside it.
- Plan prices and limits on this page are read from `plans.ts`, the same file the system uses, so they can never disagree.
- Search pages, prices and "About" are pages of their own. See "Being found" below.
- "Powered by Corewell Systems" with the logo in the footer, linked to `corewellsystems.com`.
- No invented customer counts or reviews. Real ones are added when we have them.
- Space is kept for tutorial videos for the later marketing phase.
- Visits and adverts are counted by Google Analytics, Meta and TikTok, each off until its ID is set (`src/lib/visit-tracking.ts`). They run only on the public pages where nobody writes anything, and on `/ready`, the page after a new shop is made. They are never on the free tools or on a page with a password or shop data, and the security headers refuse them there. Links between public pages are plain ones, so a counter never stays on for the next page. No name, email, number or shop name is sent.

**The Android app** has a part on the front page and a page of its own, `/android` and `/ur/android`. The pictures are real screens of the app with the sample shop, in both languages (`public/phone`).

### Being found: search engines and AI answers
Built on 2026-12-25, and made much larger on 2026-12-26. What Ammar does outside the code is in [SEO.md](SEO.md), with ready texts in [SEO-KIT.md](SEO-KIT.md).

| Pages (Urdu under `/ur`) | What they are for |
|---|---|
| `/pos-software-pakistan`, `/free-pos-software-pakistan`, `/inventory-software-pakistan`, `/khata-app-for-pc`, `/udhaar-khata-app`, `/online-store-for-shops` | What Tarazu does, for each thing that people look for |
| `/kiryana-store-software`, `/garments-shop-software` | The same for one kind of shop |
| `/pricing`, `/about`, `/android` | All plans side by side; who we are, what the word means and what is not there yet; the app |
| `/tools` and 7 pages under it | Free tools that work without a login: rate and weight, bill maker, cash counter, profit, gaz to metre, barcode labels, udhaar poster |
| `/guides` and 4 pages under it | Guides for any shopkeeper: items list with Excel, shop accounts, udhaar messages, scanner and printer prices |
| `/roman-urdu` and 2 pages under it | Urdu in English letters, the way most people type it. These have no page under `/ur` |

- Their words are in `src/messages/topics`, one file for each page, and all use `topic-page.tsx`. A new tool or guide needs a text file, its name in `topics/index.ts` and a line in `src/lib/public-pages.ts`. A new page about Tarazu also needs two small `page.tsx` files.
- `src/lib/public-pages.ts` is the one list of public pages. The site map, the language tags, the visit counting and `pnpm tell-search` read it. When the words of a page change, change its day there.
- The tools are in `src/components/tools`. Each is downloaded only on its own page. They use the money module, the receipt, the labels and the printing of the system itself. What a person writes stays on their device (`src/lib/kept.ts`), and nothing is sent to us.
- A new page is made only when it answers something new. Google counts many pages with the same words as spam, such as one page for each city.
- Each page opens with the whole answer in a few plain sentences, because AI answers quote those. It also says what Tarazu cannot do.
- Prices in these texts are {slots}, filled from `plans.ts`.
- `src/lib/search-data.ts` tells search engines who we are, the prices, the tools, the guides and the questions, in schema.org words. It also says that we are not a weighing scale. No ratings are written there until we have real ones.
- Each English and Roman Urdu page has its own share picture, `/share/` and then its address. Urdu pages share the main picture, because Nastaliq letters cannot be drawn in it.
- AI assistants may read all public pages (`robots.ts`). `/llms.txt` is a short plain guide for those that look for it. Google does not use it.
- `tarazuapp.vercel.app` sends visitors to `tarazuapp.com`, and the demo shops' stores are kept out of search.
- `pnpm tell-search` tells Bing and others (indexnow.org) that the public pages changed. Run it after they are live.
- Other products have names like ours. No page of ours names them or speaks badly of them.

### Demo accounts
A realistic sample general store with about 3 months of data, reset by one command.

| Login | To check |
|---|---|
| Demo Basic | Simple menu and locked features |
| Demo Mid | 2 users, 2 branches, transfer |
| Demo Pro | Everything unlocked |
| Demo expired | What a shopkeeper sees after the trial |
| Corewell admin | Approving payments and plans |

Logins will be listed in `docs/DEMO.md` when they are created.

### Ask Tarazu AI
- **Now:** the full screen in both languages, with example questions such as "What was my profit this week?" and "How do I add a purchase?". It clearly says "Coming soon" and never shows a made-up answer.
- **Later:** it will answer by calling our own report functions with the user's own permissions. It will never write its own database queries, so it cannot see another shop's data, and its numbers will match the reports.

---

### Customer logins in the online store

- A login is optional. It is a mobile number and password, and belongs to one shop's store only.
- Every order also has a private link that shows its status, without the person's name, mobile or address.
- A forgotten password is replaced by the shop, from Store settings, and sent to that number on WhatsApp.
- The menu shows how many online orders are new. It checks every 45 seconds while the page is open.

## 14. Build order

Each phase ends with something Ammar can open and test.

| Phase | Builds | Done when |
|---|---|---|
| **0. Base** | Project, database, design system, English/Urdu switch, money module with tests | Switch works and all money tests pass |
| **1. Accounts** | Sign-up, login, trial, plans and locks, staff, branches, security, demo logins | Shop A cannot reach shop B's data in tests |
| **2. Selling** | Items, stock, sale screen, receipt, register | A cash sale prints with scan and one key |
| **3. Khata and purchase** | Purchase, suppliers, customers, payments, returns, expenses | Every balance matches a hand calculation |
| **4. Reports and transfer** | Home numbers, all version 1 reports, stock transfer | Reports agree with each other and with the bills |
| **5. Launch-ready** | Landing page, admin panel, AI screen, import and export, help, full security check | Ammar approves version 1 |
| **6. Offline** | Keep selling without internet, then sync | A bill made offline syncs once, never twice |
| **7. Pro modules** | Accounts, payroll, salesman and load form, assets, then online store | One module at a time |
| **8. Mobile app** | The Android app, given to shops as a file | Every daily job works on a phone, in both languages. Plan: [MOBILE.md](MOBILE.md) |
| **9. AI** | AI backend, FBR if needed | They get their own plan at that time |

Phases 0 to 7 were built on 2026-12-19 and 2026-12-20, phase 8 on 2026-12-24.

**Corewell Trade** (the existing wholesale prototype in the Agency folder) is used only as reference for ideas. This is a new, separate codebase.

---

## 15. Decisions (approved by Ammar on 2026-12-19)

| # | Question | Decision |
|---|---|---|
| 1 | ~~Final name~~ | **Decided: Tarazu, `tarazuapp.com`** |
| 2 | Logo: design it here, or will you provide it? | First made here. Ammar's own logo replaced it on 2026-12-24 |
| 3 | Which shops first? | General retail: kiryana, cosmetics, garments, electronics |
| 4 | Plan prices | Rs 799, Rs 1,499, Rs 2,999. Android app: Rs 300 more (2026-12-24) |
| 5 | Branches: 2 on Mid, 5 on Pro? | Yes |
| 6 | Is version 1 phases 1 to 5, with Pro modules after it? | Yes |
| 7 | Sign-up code by email, or SMS (costs money per message)? | Email first, mobile number also saved |
| 8 | Plan payment by screenshot and admin approval? | Yes |
| 9 | Which Neon account? | The Corewell Systems Gmail account. Never the `vizo.com.pk` login on this PC |

---

## 16. Before launch

**Only Ammar can supply**

| What | Why |
|---|---|
| The domain `tarazuapp.com` and hosting | Nothing is online yet |
| An email service key (Resend) | Sign-up codes go to a test inbox on this PC until then |
| Real Cloudflare Turnstile keys | The test keys let every visitor through |
| Easypaisa and JazzCash details | Not set, so shops only see the Meezan account and its QR code. Change them, the bank and the WhatsApp number in the admin panel under "Payment details" |
| A lawyer's look at the terms and the privacy policy | They are a plain first version |
| Trademark check for the name Tarazu | |
| How long to keep the data of an ended account | Now it is kept for ever |

**To do on launch day:** a separate production database with its settings in `.env.live`, `LOCAL_TEST=no`, new secrets, our own backup, and a try with a real thermal printer and barcode scanner.

- `pnpm live db:setup`, `pnpm live db:migrate`, `pnpm live demo` and `pnpm live admin <email>` run on the real site's database. They stop if `.env.live` is incomplete or points at the test database.
- The demo shops exist on the real site too (decided 2026-12-21). `businesses.is_demo` keeps their setup and logins fixed, and `admin@demo.test` is never made there.
- Sign-up stays closed by itself until the Resend key and the real Turnstile keys are set. The demo logins work without them.
- `vercel.json` runs the site in Singapore, next to the database. `.vercelignore` keeps secrets and notes on this PC.

## 17. Offline selling

- The sale screen, its program files and the item list are kept on the device. It opens and sells without internet.
- A bill made then gets a code such as `A1-C2DA6` on its receipt, waits on the device, and is sent by itself when the internet is back. It then gets its normal number.
- It is sent to the branch and counter it was made on. A bill that was already received is never saved twice.
- Closing the drawer and signing out wait until every bill is sent.
- A cashier who lowers a price without permission while offline is not blocked, because the goods have left. It is written in the activity log.
- Everything else needs the internet and says so.
