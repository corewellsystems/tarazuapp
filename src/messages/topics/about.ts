import type { Topic } from ".";

export const about: Topic = {
  kind: "company",
  path: "/about",
  name: ["About Tarazu", "ترازو کے بارے میں"],
  short: ["Who makes it, what it is, and what it does not do yet.", "کس نے بنایا، کیا ہے، اور ابھی کیا نہیں کرتا۔"],
  title: ["What is Tarazu? Shop software by Corewell Systems", "ترازو کیا ہے؟ Corewell Systems کا دکان سافٹ ویئر"],
  description: [
    "Tarazu is shop software for Pakistan, made by Corewell Systems. What it does, who it is for, what it costs, and what it does not do yet.",
    "ترازو پاکستان کی دکانوں کا سافٹ ویئر ہے جسے Corewell Systems نے بنایا ہے۔ کیا کرتا ہے، کس کے لیے ہے، کتنے کا ہے، اور ابھی کیا نہیں کرتا۔",
  ],
  headline: ["What is Tarazu?", "ترازو کیا ہے؟"],
  answer: [
    "Tarazu (ترازو) is shop software for Pakistan, made by Corewell Systems. A shopkeeper uses it to make bills, count stock, keep udhaar khata and see the real profit, in Urdu or English, on a phone or a computer. The name is the Urdu word for a weighing scale, because a shop’s hisaab should balance.",
    "ترازو پاکستان کی دکانوں کا سافٹ ویئر ہے جسے Corewell Systems نے بنایا ہے۔ دکاندار اس سے بل بناتا ہے، اسٹاک گنتا ہے، ادھار کھاتہ رکھتا ہے اور اصل منافع دیکھتا ہے، اردو یا انگریزی میں، فون یا کمپیوٹر پر۔ نام اس لیے ترازو ہے کہ دکان کا حساب ہمیشہ برابر ہونا چاہیے۔",
  ],
  picture: "today",
  parts: [
    {
      title: ["Tarazu in short", "ترازو مختصر میں"],
      rows: [
        [["What it is", "کیا ہے"], ["Point of sale (POS), stock and khata software", "بل (POS)، اسٹاک اور کھاتے کا سافٹ ویئر"]],
        [["Made by", "کس نے بنایا"], ["Corewell Systems", "Corewell Systems"]],
        [["For", "کس کے لیے"], ["Kiryana and general stores, clothes, shoes, cosmetics, electronics, hardware, and wholesalers in Pakistan", "پاکستان کے کریانہ اور جنرل اسٹور، کپڑے، جوتے، کاسمیٹکس، الیکٹرانکس، ہارڈویئر، اور ہول سیلر"]],
        [["Languages", "زبانیں"], ["Urdu and English, on every screen and receipt", "اردو اور انگریزی، ہر اسکرین اور ہر رسید پر"]],
        [["Works on", "کہاں چلتا ہے"], ["Any phone, tablet or computer with a browser, and an app for Android 7 or newer", "براؤزر والا کوئی بھی فون، ٹیبلٹ یا کمپیوٹر، اور اینڈرائیڈ 7 یا نئے فون کی ایپ"]],
        [["Without internet", "انٹرنیٹ کے بغیر"], ["The sale screen keeps working and sends the bills later", "فروخت والی اسکرین چلتی رہتی ہے اور بل بعد میں بھیج دیتی ہے"]],
        [["Price", "قیمت"], ["{basic}, {mid} or {pro} a month. The Android app is {app} more", "بیسک {basic}، مڈ {mid} اور پرو {pro} ماہانہ۔ اینڈرائیڈ ایپ {app} مزید"]],
        [["Free trial", "مفت ٹرائل"], ["{days} days, everything open, no card", "{days} دن، سب کچھ کھلا، بغیر کارڈ"]],
        [["Website", "ویب سائٹ"], ["tarazuapp.com", "tarazuapp.com"]],
      ],
    },
    {
      title: ["What the word tarazu means", "لفظ ترازو کا مطلب"],
      rows: [
        [["Tarazu in English", "انگریزی میں"], ["A weighing scale, or a balance: two pans hanging from one beam.", "Weighing scale یا balance، یعنی ایک ڈنڈی سے لٹکے دو پلڑے۔"]],
        [["Tarazu in Urdu", "اردو میں"], ["ترازو. The word came to Urdu from Persian.", "ترازو۔ یہ لفظ فارسی سے اردو میں آیا۔"]],
        [["Also written", "انگریزی حروف میں"], ["Taraju or tarazoo", "Tarazu، اور کبھی taraju یا tarazoo"]],
        [["Why we chose it", "ہم نے یہ نام کیوں رکھا"], ["When both pans are level, nobody has been cheated. A shop’s hisaab should be like that.", "دونوں پلڑے برابر ہوں تو کسی کے ساتھ زیادتی نہیں ہوئی۔ دکان کا حساب بھی ایسا ہی ہونا چاہیے۔"]],
      ],
    },
    {
      title: ["What it does not do yet", "ابھی کیا نہیں کرتا"],
      text: ["We would rather tell you here than after you have paid.", "ہم چاہتے ہیں کہ یہ آپ کو پیسے دینے کے بعد نہیں، یہیں پتہ چل جائے۔"],
      limits: [
        ["It does not send bills to FBR.", "یہ بل FBR کو نہیں بھیجتا۔"],
        ["It does not keep batch numbers, expiry dates or IMEI numbers.", "یہ بیچ نمبر، ایکسپائری تاریخ یا IMEI نمبر نہیں رکھتا۔"],
        ["It has no tables or kitchen screen for restaurants.", "اس میں ریسٹورنٹ کے لیے میزیں یا کچن اسکرین نہیں۔"],
        ["The Android app is not on the Play Store. We send it on WhatsApp.", "اینڈرائیڈ ایپ پلے اسٹور پر نہیں۔ ہم اسے واٹس ایپ پر بھیجتے ہیں۔"],
        ["There is no iPhone app. On an iPhone it works in the browser.", "آئی فون کی ایپ نہیں۔ آئی فون پر یہ براؤزر میں چلتا ہے۔"],
      ],
    },
    {
      title: ["What we promise", "ہمارا وعدہ"],
      points: [
        ["Your records are yours. Take them out in Excel whenever you want. We never sell them.", "آپ کا ریکارڈ آپ کا ہے۔ جب چاہیں ایکسل میں نکال لیں۔ ہم اسے کبھی نہیں بیچتے۔"],
        ["No bill quietly disappears. A cancelled bill stays on record, with who did it and when.", "کوئی بل چپکے سے غائب نہیں ہوتا۔ منسوخ بل ریکارڈ میں رہتا ہے، کس نے کیا اور کب کیا۔"],
        ["When a plan ends we do not delete your data because of it.", "پلان ختم ہونے کی وجہ سے ہم آپ کا ڈیٹا حذف نہیں کرتے۔"],
        ["You talk to the people who made it, on WhatsApp.", "بات انہی لوگوں سے ہوتی ہے جنہوں نے اسے بنایا، واٹس ایپ پر۔"],
      ],
    },
  ],
  questions: [
    [
      ["Is Tarazu a weighing scale?", "کیا یہ تولنے والا ترازو ہے؟"],
      ["No. It is software for bills, stock and khata. We only took the name from the scale.", "نہیں۔ یہ بل، اسٹاک اور کھاتے کا سافٹ ویئر ہے۔ ہم نے صرف نام ترازو سے لیا ہے۔"],
    ],
    [
      ["Other apps have a similar name. Which one is yours?", "ملتے جلتے نام کی اور ایپس بھی ہیں۔ آپ کی کون سی ہے؟"],
      [
        "Tarazu is a common word, so other apps, shops and even a film carry it. Ours is the shop software at tarazuapp.com, made by Corewell Systems. When in doubt, look at the address.",
        "ترازو عام لفظ ہے، اس لیے کئی ایپس، دکانوں اور ایک فلم کا نام بھی یہی ہے۔ ہمارا دکان کا سافٹ ویئر tarazuapp.com پر ہے اور اسے Corewell Systems نے بنایا ہے۔ شک ہو تو ویب سائٹ کا پتہ دیکھ لیں۔",
      ],
    ],
    [
      ["In which cities can I use it?", "یہ کن شہروں میں چلتا ہے؟"],
      ["In all of Pakistan. You open your shop on this website, and nobody has to come and install anything.", "پورے پاکستان میں۔ دکان اسی ویب سائٹ پر کھلتی ہے، کسی کو آ کر کچھ لگانا نہیں پڑتا۔"],
    ],
    [
      ["How do I talk to you?", "آپ سے بات کیسے کروں؟"],
      ["Press “Ask on WhatsApp” on this page. You can message or call.", "اسی صفحے پر “واٹس ایپ پر پوچھیں” دبائیں۔ میسج بھی کر سکتے ہیں اور کال بھی۔"],
    ],
  ],
};
