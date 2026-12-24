# Tarazu mobile app

| | |
|---|---|
| Status | Plan approved by Ammar on 2026-12-24, with three changes: **no Play Store for now**, he gives the app file (APK) to shops himself, and it is built in full at once |
| Built | 2026-12-24, now version 1.1.0. What was tested, and what was not, is in section 8 |
| Rules | [../rules.md](../rules.md) |
| System plan | [SPEC.md](SPEC.md). This file is its phase 8, without the AI part |
| Code | [../mobile](../mobile) |

---

## 1. In short

- **One Android app, "Tarazu".** The owner, the cashier and the order booker use the same app. Their login decides what they see.
- **Android only for now.** About 91% of phones in Pakistan are Android ([StatCounter, August 2026](https://gs.statcounter.com/os-market-share/mobile/pakistan)). iPhone users keep the website, added to the home screen.
- **Same server, same database, same logins.** A bill made on the phone shows on the computer at once.
- **The daily work is made for the phone. The rare work opens our own web page inside the app.** So the app can do everything from the first day, and we do not build 45 screens twice.
- **An extra on top of any plan: Rs 300 a month** (Ammar, 2026-12-24). Free in the trial. The rules are in SPEC.md, under the price table.

---

## 2. What is in it

**Made for the phone**

| Screen | What it does |
|---|---|
| Sign in | Email or username, two-step code or a backup code, English or Urdu |
| Home | Today's sales, profit, cash and udhaar, the last days, and the first steps of a new shop |
| Sale | Scan or tap, hold, discount, cash, wallet, split, udhaar. Works without internet |
| Receipt | Print, WhatsApp, print again |
| Bills | Search, open, take a return, correct, cancel |
| Khata | Balances, one person's khata, receive or give money, WhatsApp reminder |
| Items and stock | Search, scan, add or change an item with a photo, correct the stock |
| Expenses and cash | Expense, income, owner's money, move money, money in and out by day |
| Cash drawer | Open it, count it by notes, close it |
| Online orders | Confirm, send, deliver, cancel, call or WhatsApp the customer |
| This phone | Branch and counter, printer, language, lock, notices |

**Opens our web page inside the app:** purchases, stock transfer, all reports, price lists, Excel import, labels (A4 sticker sheets only), staff logins, salaries, accounts, assets, bookings and loads, all shop settings, sign-up, forgotten password. The person stays signed in.

**Not in it:** iPhone, Ask Tarazu AI, FBR, a special tablet layout.

---

## 3. Plans are never sold inside the app

Google does not let an app lead people to another way of paying for it, not even through a web page inside the app ([Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738)). The app is not on the Play Store yet, but it follows this from the start, so nothing has to change later.

- The app shows the plan's name and its last day. No prices, bank details, QR code or upload.
- The "Plan and payment" page is closed inside the app **by the server**, not only hidden.
- When a plan ends, the app goes read-only, as on the website. The renewal message goes by email and WhatsApp.
- When the app's own days end, it shows one screen: the shop still opens in the browser, and a button for WhatsApp. It names no price. The owner sees a notice in the app from 5 days before, and gets an email 3 days before.

---

## 4. How it is built

| Part | Choice | Why |
|---|---|---|
| Tool | **Expo (React Native)**, SDK 58 | Uses our TypeScript. Android 7 and newer |
| Place | `mobile/`, with its own packages | The website's build is not touched |
| Money, dates, units, permissions, plans | Read directly from `src/shared` | One place for money. Nothing is copied |
| What a screen decides (a bill, a payment, a form, a search) | `src/logic`, used by the website and the app | One rule, two looks |
| Texts | Read directly from `src/messages` | English and Urdu stay the same everywhere |
| Receipt | The website's own receipt component, made into a small page on the phone (`src/lib/receipt-page.tsx`) | Rule 5 allows only one receipt component |
| Data on the phone | SQLite, encrypted. The key is in the phone's secure storage | Items, customers, last answers and unsent bills |
| Login | Better Auth's token, in the phone's secure storage | The server already accepts it |
| Web pages inside the app | They open signed in, with the login as a cookie for our own site only | |
| Building | On this PC | Expo's cloud would receive our code, which rule 1 does not allow |

**Printing.** Small printers have no Urdu letters. The app draws the receipt as a picture and sends that, so Urdu prints right on 58 mm and 80 mm paper. It works with Bluetooth printers and with printers on the shop's Wi-Fi. The Android part is our own (`mobile/modules/tarazu-phone`). With A4 paper, or with no printer chosen, Android's own print box opens, which can also make a PDF.

**Offline.** The same rules as section 17 of the spec. Each bill gets its ID on the phone, waits there, and is sent by itself. It is never saved twice. Signing out waits until every bill is sent. Other screens show the last numbers the phone saw, and say so.

**New orders.** The app asks our server while it is open, and Android lets it ask about every 15 minutes when it is closed. This needs no Google service. Notices that arrive at once need Firebase, which can be added with the Play Store.

---

## 5. What the server got for it

- `GET /api/v1/home`, `GET /api/v1/money`, lists of payment methods and price lists.
- `GET /api/v1/health` also says the oldest app that may still connect. An older one asks for an update.
- An "opened in the app" mode for web pages: no menu, no plan payment.
- **Closing a shop.** Only the owner can ask, with the password. The shop closes at once. For 30 days it can be brought back. Then a daily job deletes everything. The page offers the Excel export first.

**Rule for the API:** phones keep old versions for months, so in `/api/v1` we only add. We never remove or rename a field.

---

## 6. Security

- The login token is only in secure storage, never in the database or in a log.
- A lock with fingerprint or PIN can be turned on.
- Every permission and plan limit is checked on the server, as now.
- A notice says how many new orders there are, never a customer's name, number or address.
- The app talks only to `tarazuapp.com`, only over https.
- Web pages inside the app may open only our own site. Any other link opens in its own app.
- Signing out removes the shop's data from the phone.
- The app asks for the camera and notices only when they are first needed, and for Bluetooth only from the "Show paired printers" button.

---

## 7. Making a new app file

1. Raise `version` in `mobile/package.json`. A phone only takes a higher one.
2. In `mobile`: `pnpm install`, then `pnpm build-apk`. The Android tools and Java 17 must be on the PC (`ANDROID_HOME`, `JAVA_HOME`).
3. The file is in `mobile/apk`. Installed over the old app, it keeps everything on the phone.
4. If a screen changed a lot, take its picture again for the website: `public/phone`, 540 by 1200, one in English and one in Urdu. Only from the sample shop, and without phone numbers.

**The key.** `mobile/signing` holds the key that signs the app, and its password. It is not on GitHub. Without it no phone can ever be updated, only installed again. **Ammar keeps a second copy of that folder.**

**Giving it to a shop.** The phone asks once to allow installing from that app (WhatsApp, Files or Chrome). Play Protect may warn about an app it does not know.

---

## 8. What was tested

On test phones on this PC (Android 16 and 17), against the test database, in English and Urdu:

- Every screen in section 2, and the website pages inside the app.
- Selling without internet, closing the app, and the bill going by itself afterwards, once.
- Camera scanning, an item photo, the lock with a PIN, a new-order notice with the app closed.
- Receipts at 58 mm and 80 mm sent to a pretend Wi-Fi printer, and Android's print box.
- Installing a new version over the old one: login and printer stay.
- The mobile app's days: the notice before they end, the closed screen after, a bill waiting on the phone still sent, and the app opening again once days are added.
- The finished file's own ARM code, up to the sign-in screen on the real site. These test phones have an Intel processor, so `tarazu-1.1.0.apk` itself does not open on them. For testing on them, make one in `mobile/android` with `gradlew assembleRelease -PreactNativeArchitectures=x86_64`.

**Not tested, because it was not here:** a real Bluetooth printer, a real Wi-Fi printer, a real phone, a real fingerprint. Test these before giving the app to many shops.

---

## 9. Later, only on Ammar's word

- **Play Store.** Needs a Google Play developer account in the Corewell Systems Gmail, never Medocs AI or Variantage. A company account needs a registered company and a free D-U-N-S number. A personal account needs [12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465) first. The app's permanent address is `com.tarazuapp`.
- **Google's developer check.** Google is starting to ask that apps outside the Play Store also come from a developer it has checked ([Google's page](https://developer.android.com/developer-verification), read on 2026-12-24). It began on 30 September 2026 in Brazil, Indonesia, Singapore and Thailand, and spreads to the rest of the world "in 2027 and beyond". Pakistan has no date yet. Once it counts here, a phone still installs an app from an unchecked developer, but only after extra steps and a one-day wait. A full account costs 25 US dollars once. A free one covers up to 50 phones.
- **iPhone.** Costs 99 US dollars a year and needs a Mac or Expo's cloud.
- Purchases and reports made for the phone, in the order shopkeepers use them most.
- Ask Tarazu AI, when its backend exists.
