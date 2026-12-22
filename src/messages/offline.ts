import type { Texts } from ".";

export const offline = {
  noInternet: ["No internet", "انٹرنیٹ نہیں"],
  waiting: ["{count, plural, one {# bill waiting} other {# bills waiting}}", "{count} بل باقی"],
  explain: [
    "Keep selling. Bills stay safe on this device and are sent by themselves when the internet is back. Do not clear this browser’s data until then.",
    "فروخت جاری رکھیں۔ بل اس ڈیوائس پر محفوظ ہیں اور انٹرنیٹ آتے ہی خود چلے جائیں گے۔ تب تک اس براؤزر کا ڈیٹا صاف نہ کریں۔",
  ],
  sendNow: ["Send now", "ابھی بھیجیں"],
  sent: ["{count, plural, one {# waiting bill sent} other {# waiting bills sent}}", "{count} رکے ہوئے بل چلے گئے"],
  drop: ["Remove this bill", "یہ بل ہٹا دیں"],
  pageTitle: ["There is no internet", "انٹرنیٹ نہیں ہے"],
  pageText: ["You can still sell. This page needs the internet.", "آپ اب بھی فروخت کر سکتے ہیں۔ اس صفحے کے لیے انٹرنیٹ چاہیے۔"],
  openSale: ["Open the sale screen", "فروخت والی اسکرین کھولیں"],
  signOutFirst: [
    "{count, plural, one {# bill has} other {# bills have}} not been sent yet. Connect to the internet and wait until they are sent, then sign out.",
    "{count} بل ابھی نہیں گئے۔ انٹرنیٹ لگائیں، بل چلے جانے دیں، پھر لاگ آؤٹ کریں۔",
  ],
  closeFirst: [
    "{count, plural, one {# bill has} other {# bills have}} not been sent yet, so the total is not complete. Send them before closing the drawer.",
    "{count} بل ابھی نہیں گئے، اس لیے حساب پورا نہیں۔ گلّہ بند کرنے سے پہلے انہیں بھیجیں۔",
  ],
} satisfies Texts;
