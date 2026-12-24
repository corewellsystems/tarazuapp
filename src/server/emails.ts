import "server-only";
import { siteUrl } from "@/lib/site";
import { settings } from "@/messages/settings";
import { writeDate } from "@/shared/dates";
import { formatMoney } from "@/shared/money";
import { mobileApp, planDetails, type Plan, type PlanOrder } from "@/shared/plans";
import type { Email } from "./email-layout";

/** Every email Tarazu sends, in English and Urdu together because we do not know which one the reader prefers. */

const planNames = { basic: settings.planBasic, mid: settings.planMid, pro: settings.planPro };
const neverAsk = "We never ask for your password or your code, by email, phone or WhatsApp.";
const planPage = `${siteUrl}/app/settings/plan`;

type CodeReason = "email-verification" | "forget-password" | "sign-in" | "change-email";
const codeTitles: Record<CodeReason, string> = {
  "email-verification": "Confirm your email",
  "forget-password": "Reset your password",
  "sign-in": "Your sign-in code",
  "change-email": "Confirm your new email",
};

export function codeEmail(code: string, reason: CodeReason): Email {
  return {
    subject: `${code} is your Tarazu code`,
    title: codeTitles[reason],
    lines: ["Type this code on the Tarazu page. It works for 10 minutes."],
    code,
    urdu: { title: "آپ کا ترازو کوڈ", lines: ["اوپر والا کوڈ ترازو کے صفحے پر لکھیں۔ یہ 10 منٹ تک چلے گا۔ یہ کوڈ کسی کو نہ بتائیں۔"] },
    safety: `Did not ask for this? Ignore this email and nothing will change. ${neverAsk}`,
  };
}

/** For someone who signs up again with an email that already works. */
export function alreadyJoinedEmail(): Email {
  return {
    subject: "You already have a Tarazu account",
    title: "You already have an account",
    lines: ["Someone, probably you, tried to sign up with this email. It already has an account, so just sign in.", "If you forgot the password, choose “Forgot password?” on that page."],
    button: { label: "Sign in", href: `${siteUrl}/login` },
    urdu: { title: "آپ کا اکاؤنٹ پہلے سے ہے", lines: ["اس ای میل کا اکاؤنٹ پہلے سے بنا ہوا ہے، اس لیے بس لاگ ان کریں۔ پاس ورڈ یاد نہ ہو تو اسی صفحے سے نیا بنا لیں۔"] },
    safety: `If it was not you, nothing has changed. ${neverAsk}`,
  };
}

export function passwordChangedEmail(): Email {
  return {
    subject: "Your Tarazu password was changed",
    title: "Your password was changed",
    lines: [`This happened on ${writeDate(new Date(), "en", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true })}, Pakistan time.`, "If it was you, there is nothing to do."],
    button: { label: "It was not me", href: `${siteUrl}/forgot` },
    urdu: { title: "آپ کا پاس ورڈ بدل گیا ہے", lines: ["اگر یہ آپ نے بدلا ہے تو کچھ کرنے کی ضرورت نہیں۔ اگر آپ نے نہیں بدلا تو اوپر والے بٹن سے فوراً نیا پاس ورڈ بنائیں۔"] },
    safety: neverAsk,
  };
}

export type PaymentInEmail = PlanOrder & { business: string; months: number; amount: number; reference: string | null };

/** "Basic plan", "mobile app", or "Basic plan and mobile app", in English and Urdu. */
const orderNames = ({ plan, withApp }: PlanOrder): [string, string] => [
  [plan && `${planNames[plan][0]} plan`, withApp && "mobile app"].filter(Boolean).join(" and "),
  [plan && `${planNames[plan][1]} پلان`, withApp && "موبائل ایپ"].filter(Boolean).join(" اور "),
];

const paymentFacts = (payment: PaymentInEmail): [string, string][] => [
  ["Shop", payment.business],
  ["For", `${orderNames(payment)[0]}, ${payment.months === 12 ? "1 year" : "1 month"}`],
  ["Amount", formatMoney(payment.amount)],
  ["Transaction ID", payment.reference ?? "Not given"],
];

/** To the shop, as soon as it sends a payment screenshot. */
export function paymentReceivedEmail(payment: PaymentInEmail): Email {
  return {
    subject: `We got your payment screenshot: ${formatMoney(payment.amount)}`,
    title: "We are checking your payment",
    lines: ["Thank you. Your payment screenshot has reached us. We will match it with our bank account and then turn it on for your shop. We will email you as soon as it is done.", "Want to ask something? Message or call us on the WhatsApp number below."],
    facts: paymentFacts(payment),
    button: { label: "See your payment", href: planPage },
    urdu: {
      title: "ہم آپ کی ادائیگی دیکھ رہے ہیں",
      lines: ["شکریہ۔ آپ کی ادائیگی کا اسکرین شاٹ ہمیں مل گیا ہے۔ بینک سے ملا کر ہم اسے آپ کی دکان کے لیے چالو کر دیں گے اور آپ کو ای میل کریں گے۔", "کوئی بات پوچھنی ہو تو نیچے دیے گئے واٹس ایپ نمبر پر میسج یا کال کریں۔"],
    },
    safety: "You do not need to pay again while we check. Your shop’s data is safe.",
  };
}

/** To the shop, when we have found the money in the bank. */
export function planOnEmail(payment: PaymentInEmail, { startsAt, endsAt, appEndsAt }: { startsAt: Date; endsAt: Date; appEndsAt: Date | null }): Email {
  const [name, nameUrdu] = orderNames(payment);
  return {
    subject: `Payment accepted: your ${name}`,
    title: "Payment accepted. Thank you!",
    lines: [
      startsAt > new Date() ? `Your ${name} will start when your current days end, so you lose nothing.` : `Your ${name} can be used now.`,
      ...(appEndsAt ? ["Do not have the app yet? Message us on the WhatsApp number below and we will send it to you."] : []),
    ],
    facts: [
      ...paymentFacts(payment),
      ["Starts", writeDate(startsAt, "en")],
      ["Ends", writeDate(endsAt, "en")],
      ...(payment.plan && appEndsAt ? ([["Mobile app until", writeDate(appEndsAt, "en")]] as [string, string][]) : []),
    ],
    button: { label: "Open my shop", href: `${siteUrl}/app` },
    urdu: { title: "ادائیگی منظور ہو گئی، شکریہ", lines: [`${nameUrdu}: ${writeDate(startsAt, "ur")} سے ${writeDate(endsAt, "ur")} تک۔`, ...(appEndsAt ? ["موبائل ایپ ابھی نہیں ملی؟ نیچے دیے گئے واٹس ایپ نمبر پر میسج کریں، ہم بھیج دیں گے۔"] : [])] },
    safety: "Keep this email as proof of your payment.",
  };
}

/** To the shop, when we could not accept a payment. */
export function paymentRefusedEmail(payment: PaymentInEmail, reason: string | null): Email {
  return {
    subject: "We could not accept your payment",
    title: "We could not accept your payment",
    lines: ["We checked this payment and could not accept it. If you did send the money, message us on WhatsApp with your bank’s receipt and we will look again."],
    facts: [...paymentFacts(payment), ...(reason ? ([["Reason", reason]] as [string, string][]) : [])],
    button: { label: "Send it again", href: planPage },
    urdu: { title: "ادائیگی منظور نہیں ہو سکی", lines: ["ہم نے یہ ادائیگی دیکھی لیکن منظور نہیں کر سکے۔ اگر آپ نے رقم بھیجی ہے تو بینک کی رسید واٹس ایپ پر بھیجیں، ہم دوبارہ دیکھیں گے۔"] },
    safety: "Your shop’s data is safe. You can always see, print and export it.",
  };
}

/** `hasApp` means the mobile app ends on the same day. */
type Ending = { business: string; plan: Plan; isTrial: boolean; hasApp: boolean; isOver: boolean; endsAt: Date };

/** To the shop, a few days before its trial or plan ends, and once more when it has. */
export function planReminderEmail({ business, plan, isTrial, hasApp, isOver, endsAt }: Ending): Email {
  const what = isTrial ? "free trial" : `${planNames[plan][0]} plan`;
  const whatUrdu = isTrial ? "مفت ٹرائل" : `${planNames[plan][1]} پلان`;
  const [day, dayUrdu] = [writeDate(endsAt, "en"), writeDate(endsAt, "ur")];
  return {
    subject: isOver ? `Your Tarazu ${what} has ended` : `Your Tarazu ${what} ends on ${day}`,
    title: isOver ? `Your ${what} has ended` : `Your ${what} ends on ${day}`,
    lines: [
      isOver
        ? "You can still see, print and export everything. To make new bills again, choose a plan."
        : `Choose a plan before that day, and your shop keeps running without a break. ${isTrial ? "The free days you still have are not lost." : "If you renew the same plan, it is added after the days you still have."}`,
      ...(hasApp ? [`The mobile app ${isOver ? "ended" : "ends"} on the same day. To keep it, tick it when you pay: ${formatMoney(mobileApp.monthlyPrice)} a month with any plan.`] : []),
    ],
    facts: [["Shop", business], [isOver ? "Ended" : "Ends", day], ["Plans start at", `${formatMoney(planDetails.basic.monthlyPrice)} a month`]],
    button: { label: "Choose a plan", href: planPage },
    urdu: {
      title: isOver ? `آپ کا ${whatUrdu} ختم ہو گیا ہے` : `آپ کا ${whatUrdu} ${dayUrdu} کو ختم ہو رہا ہے`,
      lines: [
        isOver
          ? "آپ اب بھی سب کچھ دیکھ، پرنٹ اور نکال سکتے ہیں۔ نئے بل بنانے کے لیے پلان چنیں۔"
          : `اس سے پہلے پلان چن لیں تاکہ دکان کا کام نہ رکے۔ ${isTrial ? "آپ کے باقی مفت دن ضائع نہیں ہوں گے۔" : "یہی پلان دوبارہ لیں تو وہ باقی دنوں کے بعد شروع ہوگا۔"}`,
        ...(hasApp ? [`موبائل ایپ بھی اسی دن ${isOver ? "بند ہو گئی ہے" : "بند ہو گی"}۔ اسے جاری رکھنے کے لیے ادائیگی کرتے وقت اس پر نشان لگائیں: کسی بھی پلان کے ساتھ ${formatMoney(mobileApp.monthlyPrice)} ماہانہ۔`] : []),
      ],
    },
    safety: "Your shop’s data is safe. We do not delete it when a plan ends.",
  };
}

/** The same for the mobile app, when it does not end together with the plan. */
export function appReminderEmail({ business, isOver, endsAt }: Pick<Ending, "business" | "isOver" | "endsAt">): Email {
  const [day, dayUrdu] = [writeDate(endsAt, "en"), writeDate(endsAt, "ur")];
  return {
    subject: isOver ? "Your Tarazu mobile app has ended" : `Your Tarazu mobile app ends on ${day}`,
    title: isOver ? "Your mobile app has ended" : `Your mobile app ends on ${day}`,
    lines: [isOver ? "Renew it and the app opens again, with everything as it was." : "Renew it before that day, and the app keeps working without a break.", "Your shop itself is not affected. It opens in any browser, on a phone or a computer."],
    facts: [["Shop", business], [isOver ? "Ended" : "Ends", day], ["Mobile app", `${formatMoney(mobileApp.monthlyPrice)} a month`]],
    button: { label: "Renew the app", href: planPage },
    urdu: {
      title: isOver ? "آپ کی موبائل ایپ کے دن ختم ہو گئے ہیں" : `آپ کی موبائل ایپ ${dayUrdu} کو بند ہو رہی ہے`,
      lines: [isOver ? "ادائیگی کریں تو ایپ پہلے کی طرح کھل جائے گی۔" : "اس سے پہلے ادائیگی کر دیں تاکہ ایپ چلتی رہے۔", "آپ کی دکان پر کوئی اثر نہیں۔ وہ فون یا کمپیوٹر کے براؤزر میں کھلتی رہے گی۔"],
    },
    safety: "Your shop’s data is safe. Bills waiting on a phone are not lost.",
  };
}

/** To the owner who closed the shop, so that nobody can close it without them knowing. */
export function shopClosedEmail(business: string, deletedOn: Date): Email {
  const [day, dayUrdu] = [writeDate(deletedOn, "en"), writeDate(deletedOn, "ur")];
  return {
    subject: `Your shop is closed: ${business}`,
    title: "Your shop is closed",
    lines: [`Nobody can open it now, and its online store is off. On ${day} everything in it will be deleted for ever: items, bills, khata, pictures and logins.`, "Changed your mind? Sign in before that day and open it again. Nothing will be missing."],
    facts: [["Shop", business], ["Deleted on", day]],
    button: { label: "Open it again", href: `${siteUrl}/login` },
    urdu: {
      title: "آپ کی دکان بند ہو گئی ہے",
      lines: [`${dayUrdu} کو اس کا سب کچھ ہمیشہ کے لیے حذف ہو جائے گا: اشیاء، بل، کھاتہ، تصویریں اور لاگ ان۔`, "ارادہ بدل جائے تو اس سے پہلے لاگ ان کر کے دکان دوبارہ کھول لیں۔ کچھ بھی ضائع نہیں ہوگا۔"],
    },
    safety: `If you did not do this, sign in now, open the shop again and change your password. ${neverAsk}`,
  };
}

/** To us, so that a payment does not wait in the admin panel unseen. */
export function paymentAlertEmail(payment: PaymentInEmail, sender: { name: string; email: string; phone: string }): Email {
  return {
    subject: `Payment to check: ${formatMoney(payment.amount)} from ${payment.business}`,
    title: "A shop sent a payment",
    lines: ["Look for this amount in the bank app first. Then accept or refuse it in the admin panel."],
    facts: [...paymentFacts(payment), ["Sent by", sender.name], ["Email", sender.email], ["Shop phone", sender.phone]],
    button: { label: "Open the admin panel", href: `${siteUrl}/admin/payments` },
    safety: "A screenshot is not proof. Only your bank app shows whether the money came.",
  };
}
