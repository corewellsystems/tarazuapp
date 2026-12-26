import type { Topic } from ".";

export const udhaar: Topic = {
  kind: "product",
  path: "/udhaar-khata-app",
  name: ["Udhaar khata", "ادھار کھاتہ"],
  short: ["Udhaar that is written from the bill, with reminders on WhatsApp.", "ادھار جو بل سے خود لکھا جائے، اور واٹس ایپ پر یاد دہانی۔"],
  title: ["Udhaar khata app for shops, in Urdu and English | Tarazu", "دکان کے لیے ادھار کھاتہ ایپ، اردو میں | ترازو"],
  description: [
    "Keep udhaar ka hisaab without a register. The bill writes itself into the customer’s khata, with a limit, a date to pay, WhatsApp reminders and a printed khata. In Urdu and English.",
    "رجسٹر کے بغیر ادھار کا حساب رکھیں۔ بل خود گاہک کے کھاتے میں لکھا جاتا ہے، ادھار کی حد، ادائیگی کی تاریخ، واٹس ایپ پر یاد دہانی اور پرنٹ کھاتے کے ساتھ۔",
  ],
  headline: ["Udhaar khata that is written from the bill", "ادھار کھاتہ، جو بل سے خود لکھا جائے"],
  answer: [
    "Tarazu keeps a khata for every customer and supplier. When you sell on udhaar, the bill goes into the khata by itself, the balance is always right, and a reminder on WhatsApp is one tap away. It works in Urdu and English, on a phone or a computer.",
    "ترازو ہر گاہک اور سپلائر کا کھاتہ رکھتا ہے۔ ادھار پر بیچیں تو بل خود کھاتے میں چلا جاتا ہے، باقی رقم ہمیشہ درست رہتی ہے، اور واٹس ایپ پر یاد دہانی ایک بٹن کا کام ہے۔ اردو اور انگریزی میں، فون پر بھی اور کمپیوٹر پر بھی۔",
  ],
  picture: "khata",
  parts: [
    {
      title: ["How udhaar is written", "ادھار کیسے لکھا جاتا ہے"],
      steps: [
        ["Make the bill as usual, and press “Udhaar”.", "معمول کی طرح بل بنائیں، اور “ادھار” دبائیں۔"],
        ["Choose the customer, or add a new one with a name and mobile number.", "گاہک چنیں، یا نام اور موبائل نمبر سے نیا شامل کریں۔"],
        ["If they pay a part now, write it. Only the rest goes to the khata.", "کچھ رقم ابھی دے دیں تو لکھ لیں۔ صرف باقی رقم کھاتے میں جاتی ہے۔"],
        ["The receipt shows this bill’s udhaar and the total they owe you now.", "رسید پر اس بل کا ادھار بھی ہوتا ہے اور اب تک کا کل ادھار بھی۔"],
      ],
    },
    {
      title: ["Getting your money back", "پیسے واپس کیسے آئیں"],
      points: [
        ["See everyone who owes you and how much, and who is late.", "ایک نظر میں دیکھیں کس نے کتنا دینا ہے، اور کون تاخیر کر رہا ہے۔"],
        ["Tarazu writes the WhatsApp reminder with the name and amount. You only press send.", "ترازو نام اور رقم کے ساتھ واٹس ایپ کا پیغام لکھ دیتا ہے۔ آپ صرف بھیجیں۔"],
        ["Print the full khata, bill by bill, for anyone who does not agree with the amount.", "جو رقم نہ مانے، اسے بل بہ بل پورا کھاتہ پرنٹ کر کے دکھائیں۔"],
        ["Take a payment in cash, by Easypaisa, JazzCash or bank. The balance is right at once.", "وصولی نقد، ایزی پیسہ، جاز کیش یا بینک سے لیں۔ باقی رقم اسی وقت درست ہو جاتی ہے۔"],
        ["Set the most udhaar each person may take. The bill stops when it goes over.", "ہر شخص کے لیے ادھار کی حد طے کریں۔ حد سے اوپر جاتے ہی بل رک جاتا ہے۔"],
      ],
    },
    {
      title: ["From the paper register to Tarazu", "کاغذی رجسٹر سے ترازو تک"],
      text: [
        "You do not copy the old pages. Add each person and write one figure, their old balance. From that day, every bill and payment is added to it. Keep the register in the drawer until everyone has settled once.",
        "پرانے صفحے نقل کرنے کی ضرورت نہیں۔ ہر شخص کو شامل کریں اور صرف ایک رقم لکھیں، اس کا پرانا حساب۔ اس دن سے ہر بل اور وصولی اسی میں جڑتی جائے گی۔ رجسٹر تب تک سنبھال کر رکھیں جب تک سب ایک بار حساب نہ کر لیں۔",
      ],
    },
    {
      title: ["What you owe suppliers", "سپلائر کو کتنا دینا ہے"],
      text: [
        "Suppliers have a khata too. When you buy stock and pay only a part, the rest is written as what you owe, with the day you must pay. An advance you gave is counted as well.",
        "سپلائر کا بھی کھاتہ ہے۔ مال خریدیں اور کچھ رقم ادا کریں تو باقی آپ کے ذمے لکھی جاتی ہے، ادائیگی کی تاریخ کے ساتھ۔ دیا ہوا ایڈوانس بھی گنا جاتا ہے۔",
      ],
    },
    {
      title: ["Is a simple khata app enough for you?", "کیا آپ کے لیے سادہ کھاتہ ایپ کافی ہے؟"],
      text: [
        "If you only want to note who owes what, a free khata notebook on your phone may be enough. Tarazu is for a shop where udhaar comes from bills. The item leaves the stock, the profit is counted and the khata is written, all from one bill. It costs from {basic} a month after {days} free days.",
        "اگر آپ صرف یہ لکھنا چاہتے ہیں کہ کس نے کتنا دینا ہے، تو فون پر کوئی مفت کھاتہ ایپ کافی ہو سکتی ہے۔ ترازو اس دکان کے لیے ہے جہاں ادھار بل سے بنتا ہے۔ ایک ہی بل سے چیز اسٹاک سے نکلتی ہے، منافع گنا جاتا ہے اور کھاتہ لکھا جاتا ہے۔ {days} مفت دنوں کے بعد قیمت {basic} ماہانہ سے شروع۔",
      ],
    },
  ],
  questions: [
    [
      ["How should a shop keep udhaar ka hisaab?", "دکان میں ادھار کا حساب کیسے رکھیں؟"],
      [
        "Write it at the moment of the sale, with the date and the items, and never from memory at night. Agree on a limit and a day to pay with each person. Look at the late list once a week, and give a printed khata when you ask for the money.",
        "ادھار اسی وقت لکھیں جب چیز دیں، تاریخ اور اشیاء کے ساتھ، رات کو یاد سے نہیں۔ ہر شخص سے حد اور ادائیگی کا دن طے کریں۔ ہفتے میں ایک بار تاخیر والوں کی لسٹ دیکھیں، اور پیسے مانگتے وقت پرنٹ کھاتہ دیں۔",
      ],
    ],
    [
      ["Are the WhatsApp reminders automatic?", "کیا واٹس ایپ کی یاد دہانی خود چلی جاتی ہے؟"],
      [
        "No. Tarazu prepares the message and opens WhatsApp, and you press send. So nobody is reminded unless you want it.",
        "نہیں۔ ترازو پیغام تیار کر کے واٹس ایپ کھول دیتا ہے، بھیجتے آپ ہیں۔ اس لیے آپ کی مرضی کے بغیر کسی کو یاد دہانی نہیں جاتی۔",
      ],
    ],
    [
      ["Is my khata lost if my phone is lost?", "فون گم ہو جائے تو کیا کھاتہ بھی گیا؟"],
      [
        "No. Sign in from another phone or a computer and every khata is there. Only bills made without internet, and not sent yet, are on that one phone.",
        "نہیں۔ کسی اور فون یا کمپیوٹر سے لاگ ان کریں، ہر کھاتہ موجود ہوگا۔ صرف وہ بل اسی فون میں ہوتے ہیں جو انٹرنیٹ کے بغیر بنے اور ابھی گئے نہیں۔",
      ],
    ],
    [
      ["Can I write udhaar without internet?", "کیا انٹرنیٹ کے بغیر ادھار لکھ سکتا ہوں؟"],
      [
        "Yes, on the sale screen. The bill waits on your device and joins the khata when the internet is back. The udhaar limit is not checked while you are offline.",
        "جی ہاں، فروخت والی اسکرین پر۔ بل ڈیوائس میں رہتا ہے اور انٹرنیٹ آتے ہی کھاتے میں چلا جاتا ہے۔ انٹرنیٹ بند ہو تو ادھار کی حد نہیں دیکھی جاتی۔",
      ],
    ],
    [
      ["Can I take the khata out in Excel?", "کیا کھاتہ ایکسل میں نکال سکتا ہوں؟"],
      ["Yes. The list of everyone who owes you, and what you owe, can be taken out in Excel at any time.", "جی ہاں۔ جن سے لینا ہے اور جنہیں دینا ہے، سب کی لسٹ کبھی بھی ایکسل میں نکال سکتے ہیں۔"],
    ],
  ],
};
