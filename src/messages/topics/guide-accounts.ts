import type { Topic } from ".";
import { ltr } from "../left-to-right";

export const accountsGuide: Topic = {
  kind: "guide",
  path: "/guides/shop-accounts",
  name: ["Shop accounts", "دکان کا حساب کتاب"],
  short: ["What to write each day, and how to find the month’s profit.", "روز کیا لکھیں، اور مہینے کا منافع کیسے نکالیں۔"],
  title: ["How to keep shop accounts: daily and monthly, with examples", "دکان کا حساب کتاب کیسے رکھیں: روزانہ اور ماہانہ، مثال کے ساتھ"],
  description: [
    "Dukan ka hisab kitab in simple steps: five figures to write each day, one full day as an example, and how to find the real profit of the month. For a register or a phone.",
    "دکان کا حساب کتاب آسان قدموں میں: روز لکھنے والی پانچ رقمیں، پورے ایک دن کی مثال، اور مہینے کا اصل منافع نکالنے کا طریقہ۔ رجسٹر کے لیے بھی اور فون کے لیے بھی۔",
  ],
  headline: ["How to keep your shop’s accounts", "دکان کا حساب کتاب کیسے رکھیں"],
  answer: [
    "Write five figures every day: the cash you began with, sales, udhaar given and received, expenses, and the cash at night. Once a month, take the cost of the goods you sold and all expenses from the sales. What is left is your profit. It takes ten minutes a day.",
    "روز پانچ رقمیں لکھیں: صبح کا نقد، فروخت، ادھار دیا اور لیا، خرچے، اور رات کا نقد۔ مہینے میں ایک بار فروخت میں سے بکے ہوئے مال کی لاگت اور سارے خرچے نکال دیں۔ جو بچے وہ آپ کا منافع ہے۔ دن کے دس منٹ لگتے ہیں۔",
  ],
  parts: [
    {
      title: ["One day, written out", "ایک دن کا پورا حساب"],
      text: [
        "Here is a day of a small general store. The last column shows what changes the cash in the drawer. Easypaisa and udhaar are sales too, but they are not in the drawer.",
        "یہ ایک چھوٹے جنرل اسٹور کا ایک دن ہے۔ آخری خانے میں وہ ہے جس سے گلّے کا نقد بدلتا ہے۔ ایزی پیسہ اور ادھار بھی فروخت ہے، لیکن وہ گلّے میں نہیں آتا۔",
      ],
      table: [
        [["What happened", "کیا ہوا"], ["Rupees", "روپے"], ["In the drawer", "گلّے میں"]],
        [["Cash in the morning", "صبح کا نقد"], ["5,000", "5,000"], ["5,000", "5,000"]],
        [["Sold for cash", "نقد فروخت"], ["38,400", "38,400"], ["+ 38,400", ltr("+ 38,400")]],
        [["Sold on Easypaisa", "ایزی پیسہ پر فروخت"], ["6,200", "6,200"], ["0", "0"]],
        [["Sold on udhaar", "ادھار پر فروخت"], ["4,500", "4,500"], ["0", "0"]],
        [["Old udhaar received in cash", "پرانا ادھار نقد وصول"], ["2,000", "2,000"], ["+ 2,000", ltr("+ 2,000")]],
        [["Tea, bags, rickshaw", "چائے، تھیلیاں، رکشہ"], ["1,150", "1,150"], ["− 1,150", ltr("− 1,150")]],
        [["Paid to a supplier", "سپلائر کو دیے"], ["15,000", "15,000"], ["− 15,000", ltr("− 15,000")]],
        [["Cash there should be at night", "رات کو ہونا چاہیے"], ["29,250", "29,250"], ["29,250", "29,250"]],
      ],
      next: [["Count the notes with our cash counter", "ہمارے ٹول سے نوٹ گنیں"], "/tools/cash-counter"],
    },
    {
      title: ["What that day tells you", "اس دن سے کیا پتہ چلا"],
      points: [
        ["You sold for Rs 49,100: cash, Easypaisa and udhaar together. This is your sale, not the 38,400 in the drawer.", "آپ نے 49,100 روپے کا مال بیچا: نقد، ایزی پیسہ اور ادھار ملا کر۔ اصل فروخت یہ ہے، گلّے والے 38,400 نہیں۔"],
        ["The Rs 2,000 of old udhaar is not a sale today. It was a sale on the day you gave the goods.", "پرانے ادھار کے 2,000 روپے آج کی فروخت نہیں۔ وہ اس دن کی فروخت تھی جب مال دیا تھا۔"],
        ["If the drawer has Rs 28,900 and not 29,250, you are Rs 350 short. Look for it the same night. After two days nobody remembers.", "گلّے میں 29,250 کی جگہ 28,900 ہوں تو 350 روپے کم ہیں۔ اسی رات ڈھونڈیں۔ دو دن بعد کسی کو یاد نہیں رہتا۔"],
      ],
    },
    {
      title: ["The month’s real profit", "مہینے کا اصل منافع"],
      text: [
        "Cash in the drawer is not profit, because part of it must buy the goods again. First find what the sold goods cost you: the stock at the start, plus what you bought, minus the stock at the end.",
        "گلّے کا نقد منافع نہیں، کیونکہ اس میں سے دوبارہ مال بھی خریدنا ہے۔ پہلے نکالیں کہ جو مال بکا وہ آپ کو کتنے کا پڑا تھا: شروع کا اسٹاک، جمع مہینے کی خریداری، تفریق آخر کا اسٹاک۔",
      ],
      table: [
        [["The month", "مہینہ"], ["Rupees", "روپے"], ["How", "کیسے"]],
        [["Sales", "کل فروخت"], ["1,200,000", "1,200,000"], ["All the days together", "سب دن ملا کر"]],
        [["Cost of the goods sold", "بکے ہوئے مال کی لاگت"], ["1,020,000", "1,020,000"], ["400,000 + 1,050,000 − 430,000", ltr("400,000 + 1,050,000 − 430,000")]],
        [["Profit on goods", "مال پر منافع"], ["180,000", "180,000"], ["1,200,000 − 1,020,000", ltr("1,200,000 − 1,020,000")]],
        [["Expenses", "خرچے"], ["95,000", "95,000"], ["Rent 30,000, electricity 18,000, worker 35,000, other 12,000", "کرایہ 30,000، بجلی 18,000، ملازم 35,000، دیگر 12,000"]],
        [["Your profit", "آپ کا منافع"], ["85,000", "85,000"], ["180,000 − 95,000", ltr("180,000 − 95,000")]],
      ],
    },
    {
      title: ["Three registers are enough", "تین رجسٹر کافی ہیں"],
      rows: [
        [["The daily book (roznamcha)", "روزنامچہ"], ["One page for each day, with the table above.", "ہر دن کا ایک صفحہ، اوپر والی ٹیبل کے ساتھ۔"]],
        [["The udhaar khata", "ادھار کھاتہ"], ["One page for each person: date, what they took, what they gave, what is left.", "ہر شخص کا ایک صفحہ: تاریخ، کیا لیا، کتنا دیا، کتنا باقی۔"]],
        [["Purchases", "خریداری"], ["Each supplier’s bill: date, amount, how much you paid, how much you owe. Keep the paper bills in one file.", "ہر سپلائر کا بل: تاریخ، رقم، کتنا دیا، کتنا دینا ہے۔ کاغذ کے بل ایک فائل میں رکھیں۔"]],
      ],
    },
    {
      title: ["Mistakes that hide the profit", "غلطیاں جو منافع چھپا دیتی ہیں"],
      limits: [
        ["Money for the house comes out of the drawer without being written. Fix a monthly amount for yourself, and take only that.", "گھر کے پیسے گلّے سے لکھے بغیر نکالنا۔ اپنی ماہانہ رقم طے کریں، اور صرف وہی لیں۔"],
        ["Goods used at home are forgotten. Write them at cost.", "گھر میں استعمال ہوا مال بھول جانا۔ اسے لاگت پر لکھیں۔"],
        ["Udhaar is written at night from memory. Write it while the customer is standing there.", "ادھار رات کو یاد سے لکھنا۔ اسی وقت لکھیں جب گاہک سامنے ہو۔"],
        ["A big purchase is counted as an expense. It is not lost, it is standing on your shelf.", "بڑی خریداری کو خرچہ سمجھنا۔ وہ پیسہ گیا نہیں، شیلف پر کھڑا ہے۔"],
        ["The end stock is guessed. Count at least the twenty costliest items.", "آخر کا اسٹاک اندازے سے لکھنا۔ کم از کم بیس مہنگی چیزیں ضرور گنیں۔"],
      ],
    },
    {
      title: ["When a register is no longer enough", "جب رجسٹر کافی نہ رہے"],
      text: [
        "If you make more than about thirty bills a day, or someone else sits at the counter, the writing itself becomes the problem. Then software does it from the bill. In Tarazu the sale, the udhaar, the stock and the cost are written once, and the day’s profit is on the first screen.",
        "اگر دن میں تیس سے زیادہ بل بنتے ہیں، یا کاؤنٹر پر کوئی اور بیٹھتا ہے، تو لکھنا خود مسئلہ بن جاتا ہے۔ تب یہ کام سافٹ ویئر بل سے کرتا ہے۔ ترازو میں فروخت، ادھار، اسٹاک اور لاگت ایک ہی بار لکھی جاتی ہے، اور دن کا منافع پہلی اسکرین پر ہوتا ہے۔",
      ],
      next: [["What POS software does", "POS سافٹ ویئر کیا کرتا ہے"], "/pos-software-pakistan"],
    },
  ],
  questions: [
    [
      ["What is a roznamcha?", "روزنامچہ کیا ہوتا ہے؟"],
      ["The daily book of a shop. Everything that came in and went out that day is written in it, in the order it happened.", "دکان کی روز کی کتاب۔ اس دن جو آیا اور جو گیا، سب اسی ترتیب سے لکھا جاتا ہے جیسے ہوا۔"],
    ],
    [
      ["Can I know the profit of one day without software?", "کیا سافٹ ویئر کے بغیر ایک دن کا منافع معلوم ہو سکتا ہے؟"],
      [
        "Only roughly. If your goods leave about 15% of the price, a sale of Rs 49,100 leaves about Rs 7,400 before expenses. The exact figure needs the cost of each item sold.",
        "صرف اندازے سے۔ اگر آپ کے مال پر قیمت کا تقریباً 15% بچتا ہے تو 49,100 کی فروخت پر خرچوں سے پہلے تقریباً 7,400 روپے بچے۔ صحیح ہندسے کے لیے ہر بکی ہوئی چیز کی لاگت چاہیے۔",
      ],
    ],
    [
      ["Do I need an accountant?", "کیا اکاؤنٹنٹ رکھنا ضروری ہے؟"],
      [
        "Not for daily work. For income tax and sales tax, ask a tax adviser once a year, and take these registers with you.",
        "روز کے کام کے لیے نہیں۔ انکم ٹیکس اور سیلز ٹیکس کے لیے سال میں ایک بار ٹیکس مشیر سے پوچھیں، اور یہی رجسٹر ساتھ لے جائیں۔",
      ],
    ],
  ],
};
