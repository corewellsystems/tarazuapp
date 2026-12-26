import type { Topic } from ".";

export const kiryana: Topic = {
  kind: "product",
  path: "/kiryana-store-software",
  name: ["For kiryana stores", "کریانہ اسٹور کے لیے"],
  short: ["Loose goods by the kilo, cartons and pieces, and the mohalla’s udhaar.", "کھلا مال کلو کے حساب سے، کارٹن اور عدد، اور محلے کا ادھار۔"],
  title: ["Kiryana store software: bills, stock and udhaar | Tarazu", "کریانہ اسٹور کا سافٹ ویئر: بل، اسٹاک اور ادھار | ترازو"],
  description: [
    "Billing and stock software for kiryana (karyana) and general stores in Pakistan. Loose goods by the kilo, cartons and pieces, udhaar khata, and sales without internet. From {basic} a month.",
    "پاکستان کے کریانہ اور جنرل اسٹور کے لیے بل اور اسٹاک کا سافٹ ویئر۔ کھلا مال کلو کے حساب سے، کارٹن اور عدد، ادھار کھاتہ، اور انٹرنیٹ کے بغیر فروخت۔ {basic} ماہانہ سے۔",
  ],
  headline: ["Software for your kiryana store", "آپ کے کریانہ اسٹور کا سافٹ ویئر"],
  answer: [
    "Tarazu is billing and stock software for kiryana and general stores in Pakistan. It sells loose goods by the kilo, counts cartons and pieces together, keeps each customer’s udhaar, and goes on selling when the internet stops. It costs from {basic} a month.",
    "ترازو پاکستان کے کریانہ اور جنرل اسٹور کے لیے بل اور اسٹاک کا سافٹ ویئر ہے۔ یہ کھلا مال کلو کے حساب سے بیچتا ہے، کارٹن اور عدد کو اکٹھا گنتا ہے، ہر گاہک کا ادھار رکھتا ہے، اور انٹرنیٹ بند ہو تب بھی چلتا ہے۔ قیمت {basic} ماہانہ سے شروع۔",
  ],
  picture: "sell",
  parts: [
    {
      title: ["Daal, sugar and rice by the kilo", "دال، چینی اور چاول کلو کے حساب سے"],
      text: [
        "Set the item to sell by kilogram and give the price of one kilo. At the counter type the weight, and the amount is worked out for you. Loose oil and milk go by the litre in the same way.",
        "چیز کو کلو پر رکھیں اور ایک کلو کی قیمت لکھ دیں۔ کاؤنٹر پر صرف وزن لکھیں، رقم خود نکل آئے گی۔ کھلا تیل اور دودھ اسی طرح لیٹر کے حساب سے۔",
      ],
      rows: [
        [["One pao", "ایک پاؤ"], ["Type 0.25", "0.25 لکھیں"]],
        [["Half a kilo", "آدھا کلو"], ["Type 0.5", "0.5 لکھیں"]],
        [["One and a half kilo", "ڈیڑھ کلو"], ["Type 1.5", "1.5 لکھیں"]],
      ],
    },
    {
      title: ["Buy by the carton, sell by the piece", "کارٹن میں خریدیں، عدد میں بیچیں"],
      points: [
        ["Write once that a carton has 12 inside. Stock is then counted in pieces, however you buy or sell.", "ایک بار لکھ دیں کہ کارٹن میں 12 ہیں۔ پھر جیسے بھی خریدیں یا بیچیں، اسٹاک عدد میں گنا جاتا ہے۔"],
        ["The carton can have its own price and its own barcode.", "کارٹن کی اپنی قیمت اور اپنا بارکوڈ ہو سکتا ہے۔"],
        ["Freight and loading are shared over the items you bought, so the profit on each is right.", "کرایہ اور لوڈنگ خریدی ہوئی چیزوں پر بٹ جاتا ہے، اس لیے ہر چیز کا منافع صحیح نکلتا ہے۔"],
      ],
    },
    {
      title: ["The mohalla’s udhaar", "محلے کا ادھار"],
      text: [
        "Press “Udhaar”, choose the customer, and the bill is in their khata. Set the most you will give each person and the days to pay. At the end of the month, print the khata or send a reminder on WhatsApp.",
        "“ادھار” دبائیں، گاہک چنیں، اور بل اس کے کھاتے میں۔ ہر شخص کے لیے ادھار کی حد اور ادائیگی کے دن طے کریں۔ مہینے کے آخر میں کھاتہ پرنٹ کریں یا واٹس ایپ پر یاد دہانی بھیجیں۔",
      ],
    },
    {
      title: ["What to buy, and where the money went", "کیا خریدنا ہے، اور پیسہ کہاں گیا"],
      points: [
        ["A list of what is running low, before the customer tells you.", "جو چیزیں ختم ہو رہی ہیں ان کی لسٹ، گاہک کے بتانے سے پہلے۔"],
        ["Take out what was damaged, expired or used at home, with the reason, so the count stays true.", "جو مال خراب، ایکسپائر یا گھر میں استعمال ہوا، اسے وجہ کے ساتھ نکالیں، تاکہ گنتی درست رہے۔"],
        ["Count the drawer at night and see at once if cash is short.", "رات کو گلّہ گنیں اور فوراً دیکھیں کہ نقد کم تو نہیں۔"],
        ["The day’s profit, after the cost of goods and your expenses.", "دن کا منافع، مال کی لاگت اور خرچے نکال کر۔"],
      ],
    },
    {
      title: ["How to start in one evening", "ایک شام میں کیسے شروع کریں"],
      steps: [
        ["Open your shop here. It is free for {days} days and needs no card.", "یہاں اپنی دکان کھولیں۔ {days} دن مفت، کارڈ کی ضرورت نہیں۔"],
        ["Add only the 50 items you sell most. Scan each one, then write its name and price. The rest can wait.", "صرف وہ 50 چیزیں شامل کریں جو سب سے زیادہ بکتی ہیں۔ ہر ایک کو اسکین کریں، نام اور قیمت لکھیں۔ باقی بعد میں۔"],
        ["Write each udhaar customer’s old balance from your register.", "رجسٹر سے ہر ادھار والے گاہک کا پرانا حساب لکھ دیں۔"],
        ["Make tomorrow’s first bill in Tarazu, and add new items as they come to the counter.", "کل کا پہلا بل ترازو میں بنائیں، اور نئی چیزیں کاؤنٹر پر آتے ہی شامل کرتے جائیں۔"],
      ],
    },
  ],
  questions: [
    [
      ["How do I sell items that have no barcode?", "جن چیزوں پر بارکوڈ نہیں، انہیں کیسے بیچوں؟"],
      [
        "Tap the item on the screen, or type the first letters of its name in English or Urdu. You can also make a barcode in Tarazu and print the label.",
        "اسکرین پر چیز دبائیں، یا اس کے نام کے پہلے حروف اردو یا انگریزی میں لکھیں۔ آپ ترازو میں اپنا بارکوڈ بنا کر لیبل بھی پرنٹ کر سکتے ہیں۔",
      ],
    ],
    [
      ["Does it connect to a weighing scale?", "کیا یہ وزن کرنے والے ترازو سے جڑتا ہے؟"],
      ["No. Weigh on your own scale and type the weight.", "نہیں۔ اپنے کانٹے پر تولیں اور وزن لکھ دیں۔"],
    ],
    [
      ["Does it warn me about expiry dates?", "کیا یہ ایکسپائری تاریخ بتاتا ہے؟"],
      [
        "No. You can take expired goods out of stock with the reason, but Tarazu does not keep the date on each packet.",
        "نہیں۔ ایکسپائر مال وجہ کے ساتھ اسٹاک سے نکال سکتے ہیں، لیکن ترازو ہر پیکٹ کی تاریخ نہیں رکھتا۔",
      ],
    ],
    [
      ["The light goes and the internet stops. What then?", "بجلی چلی جائے اور انٹرنیٹ بند ہو جائے تو؟"],
      [
        "Sell from your phone. Bills are saved on it and are sent by themselves later. Open the sale screen once while you have internet, so it is ready.",
        "فون سے بیچتے رہیں۔ بل اسی میں محفوظ رہتے ہیں اور بعد میں خود چلے جاتے ہیں۔ ایک بار انٹرنیٹ کے ساتھ فروخت والی اسکرین کھول لیں تاکہ وہ تیار رہے۔",
      ],
    ],
    [
      ["Which plan does a small kiryana store need?", "چھوٹے کریانہ اسٹور کو کون سا پلان چاہیے؟"],
      [
        "If you sit at the counter yourself, Basic at {basic} a month is enough. If a worker also makes bills, take Mid at {mid}, so that they have their own login.",
        "اگر کاؤنٹر پر آپ خود بیٹھتے ہیں تو بیسک، {basic} ماہانہ، کافی ہے۔ اگر ملازم بھی بل بناتا ہے تو مڈ، {mid}، لیں تاکہ اس کا اپنا لاگ ان ہو۔",
      ],
    ],
  ],
};
