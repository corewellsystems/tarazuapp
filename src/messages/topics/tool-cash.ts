import type { Topic } from ".";
import { ltr } from "../left-to-right";

export const cashTool: Topic = {
  kind: "tool",
  path: "/tools/cash-counter",
  name: ["Cash counter", "نقد گنیں"],
  short: ["Count notes and coins, and see if the drawer is short.", "نوٹ اور سکے گنیں، اور دیکھیں گلّہ کم تو نہیں۔"],
  title: ["Cash calculator for Pakistan: count notes and coins | Tarazu", "کیش کیلکولیٹر: پاکستانی نوٹ اور سکے گنیں | ترازو"],
  description: [
    "Write how many notes of Rs 5,000, 1,000, 500, 100, 50, 20 and 10 you have, and get the total. See at once if the cash drawer is short or extra. Free, in Urdu and English.",
    "لکھیں کہ 5,000 سے 10 روپے تک کے کتنے نوٹ ہیں، اور کل رقم دیکھیں۔ فوراً پتہ چلے کہ گلّہ کم ہے یا زیادہ۔ مفت، اردو اور انگریزی میں۔",
  ],
  headline: ["Cash calculator for Pakistani notes", "پاکستانی نوٹوں کا کیش کیلکولیٹر"],
  answer: [
    "Write how many notes of each kind you have, and your coins in rupees. The total is ready as you type. Then write how much there should be, and see if the cash is short or extra.",
    "ہر نوٹ کی تعداد لکھیں، اور سکوں کی کل رقم۔ لکھتے ہی کل نقد سامنے آ جاتا ہے۔ پھر لکھیں کہ کتنا ہونا چاہیے، اور دیکھیں کہ نقد کم ہے یا زیادہ۔",
  ],
  tool: "cash",
  parts: [
    {
      title: ["How much is in one packet of notes", "نوٹوں کی ایک گڈی میں کتنے روپے"],
      text: ["A packet from the bank has 100 notes. Ten packets make a bundle of 1,000 notes.", "بینک کی ایک گڈی میں 100 نوٹ ہوتے ہیں۔ دس گڈیاں مل کر 1,000 نوٹوں کا بنڈل۔"],
      table: [
        [["Note", "نوٹ"], ["One packet (100 notes)", "ایک گڈی (100 نوٹ)"], ["Ten packets (1,000 notes)", "دس گڈیاں (1,000 نوٹ)"]],
        [["Rs 5,000", "5,000 روپے"], ["Rs 500,000 (5 lakh)", "5 لاکھ روپے"], ["Rs 5,000,000 (50 lakh)", "50 لاکھ روپے"]],
        [["Rs 1,000", "1,000 روپے"], ["Rs 100,000 (1 lakh)", "1 لاکھ روپے"], ["Rs 1,000,000 (10 lakh)", "10 لاکھ روپے"]],
        [["Rs 500", "500 روپے"], ["Rs 50,000", "50 ہزار روپے"], ["Rs 500,000 (5 lakh)", "5 لاکھ روپے"]],
        [["Rs 100", "100 روپے"], ["Rs 10,000", "10 ہزار روپے"], ["Rs 100,000 (1 lakh)", "1 لاکھ روپے"]],
        [["Rs 50", "50 روپے"], ["Rs 5,000", "5 ہزار روپے"], ["Rs 50,000", "50 ہزار روپے"]],
        [["Rs 20", "20 روپے"], ["Rs 2,000", "2 ہزار روپے"], ["Rs 20,000", "20 ہزار روپے"]],
        [["Rs 10", "10 روپے"], ["Rs 1,000", "1 ہزار روپے"], ["Rs 10,000", "10 ہزار روپے"]],
      ],
    },
    {
      title: ["How much should be in the drawer?", "گلّے میں کتنا ہونا چاہیے؟"],
      text: ["Begin with the morning’s cash, add what came in, and take away what went out. Only cash counts here, not Easypaisa or card.", "صبح کے نقد سے شروع کریں، جو آیا وہ جمع کریں، جو گیا وہ نکالیں۔ یہاں صرف نقد گنیں، ایزی پیسہ یا کارڈ نہیں۔"],
      rows: [
        [["Cash in the morning", "صبح کا نقد"], ["Rs 5,000", "5,000 روپے"]],
        [["Cash sales", "نقد فروخت"], ["+ Rs 38,400", `${ltr("+ 38,400")} روپے`]],
        [["Old udhaar received", "پرانا ادھار وصول"], ["+ Rs 2,000", `${ltr("+ 2,000")} روپے`]],
        [["Tea, bags and other expenses", "چائے، تھیلیاں اور دوسرے خرچے"], ["− Rs 1,150", `${ltr("− 1,150")} روپے`]],
        [["Taken home", "گھر لے گئے"], ["− Rs 20,000", `${ltr("− 20,000")} روپے`]],
        [["There should be", "ہونا چاہیے"], ["Rs 24,250", "24,250 روپے"]],
      ],
    },
    {
      title: ["If the cash is short, look here first", "نقد کم ہو تو پہلے یہاں دیکھیں"],
      points: [
        ["An expense nobody wrote down: tea, a rickshaw, a loose bag of ice.", "کوئی خرچہ جو لکھا نہیں گیا: چائے، رکشہ، برف۔"],
        ["A sale on udhaar or Easypaisa that was counted as cash.", "ادھار یا ایزی پیسہ کی فروخت جو نقد میں گن لی گئی۔"],
        ["Wrong change, most often for a Rs 5,000 note in a rush.", "غلط بقایا، خاص طور پر رش میں 5,000 کے نوٹ پر۔"],
        ["Cash taken for the house and not written.", "گھر کے لیے نکالا ہوا نقد جو لکھا نہیں گیا۔"],
        ["If it is short again and again with the same person at the counter, count at every change of shift.", "اگر ایک ہی شخص کے وقت میں بار بار کم ہو تو ہر شفٹ بدلنے پر گنیں۔"],
      ],
    },
    {
      title: ["Let the counter add it up", "یہ حساب کاؤنٹر خود کرے"],
      text: [
        "In Tarazu you open the drawer in the morning and count it at night. The software already knows the cash sales, the udhaar received and the expenses, so it tells you at once what is short, and who was at the counter.",
        "ترازو میں آپ صبح گلّہ کھولتے ہیں اور رات کو گنتے ہیں۔ نقد فروخت، وصول شدہ ادھار اور خرچے سافٹ ویئر کو پہلے سے معلوم ہوتے ہیں، اس لیے وہ فوراً بتا دیتا ہے کہ کتنا کم ہے، اور کاؤنٹر پر کون تھا۔",
      ],
      next: [["How to keep the day’s accounts", "روز کا حساب کیسے رکھیں"], "/guides/shop-accounts"],
    },
  ],
  questions: [
    [
      ["How many lakh is a packet of Rs 5,000 notes?", "5,000 والے نوٹوں کی گڈی کتنے لاکھ کی ہوتی ہے؟"],
      ["5 lakh. A packet has 100 notes, and 100 × 5,000 is 500,000.", `5 لاکھ۔ گڈی میں 100 نوٹ ہوتے ہیں، اور ${ltr("100 × 5,000 = 500,000")}۔`],
    ],
    [
      ["Where do I write the Rs 75 note?", "75 روپے کا نوٹ کہاں لکھوں؟"],
      ["Add it to the coins box in rupees. Two of them are 150.", "سکوں والے خانے میں روپے لکھ دیں۔ دو نوٹ ہوں تو 150۔"],
    ],
    [
      ["Is my count saved?", "کیا میری گنتی محفوظ ہوتی ہے؟"],
      ["No. It is gone when you close the page. Send it to yourself on WhatsApp if you want to keep it.", "نہیں۔ صفحہ بند کرتے ہی ختم ہو جاتی ہے۔ رکھنی ہو تو واٹس ایپ پر خود کو بھیج دیں۔"],
    ],
  ],
};
