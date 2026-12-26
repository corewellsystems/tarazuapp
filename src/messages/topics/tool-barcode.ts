import type { Topic } from ".";

export const barcodeTool: Topic = {
  kind: "tool",
  path: "/tools/barcode-labels",
  name: ["Barcode labels", "بارکوڈ لیبل"],
  short: ["Price stickers with a barcode, on A4 or a label roll.", "بارکوڈ والے قیمت کے اسٹیکر، اے 4 یا لیبل رول پر۔"],
  title: ["Barcode maker: print price labels and stickers free | Tarazu", "بارکوڈ بنائیں: قیمت کے لیبل اور اسٹیکر مفت پرنٹ کریں | ترازو"],
  description: [
    "Make barcode stickers with your shop’s name, the item and the price. Print 40 on an A4 sheet from an ordinary printer, or on a 50 × 25 mm label roll. Free, no login.",
    "دکان کے نام، چیز اور قیمت کے ساتھ بارکوڈ والے اسٹیکر بنائیں۔ عام پرنٹر سے اے 4 شیٹ پر 40 لیبل نکالیں، یا 50 × 25 ملی میٹر کے لیبل رول پر۔ مفت، بغیر لاگ ان۔",
  ],
  headline: ["Barcode maker for price labels", "قیمت کے لیبل کے لیے بارکوڈ بنائیں"],
  answer: [
    "Write the item, the price and the barcode, and print the stickers on A4 paper or on a label roll. If the item has no barcode of its own, make a new one with one button. Free, without a login.",
    "چیز کا نام، قیمت اور بارکوڈ لکھیں، اور اسٹیکر اے 4 کاغذ یا لیبل رول پر نکالیں۔ چیز پر اپنا بارکوڈ نہیں تو ایک بٹن سے نیا بنا لیں۔ مفت، بغیر لاگ ان۔",
  ],
  tool: "labels",
  parts: [
    {
      title: ["Which paper to use", "کون سا کاغذ لیں"],
      rows: [
        [["A4 sticker paper", "اے 4 اسٹیکر پیپر"], ["The cheapest way to begin. Any inkjet or laser printer will do. Print, then cut with scissors.", "شروع کرنے کا سب سے سستا طریقہ۔ کوئی بھی انک جیٹ یا لیزر پرنٹر چلے گا۔ پرنٹ کریں، پھر قینچی سے کاٹ لیں۔"]],
        [["A4 sheet already cut into 40", "پہلے سے کٹی ہوئی 40 لیبل کی شیٹ"], ["Sheets from different makers differ a little. Print one on plain paper first and hold it over the sheet against the light.", "ہر کمپنی کی شیٹ میں ذرا فرق ہوتا ہے۔ پہلے سادہ کاغذ پر نکالیں اور اسے شیٹ پر رکھ کر روشنی میں دیکھ لیں۔"]],
        [["Label roll, 50 × 25 mm", "لیبل رول، 50 × 25 ملی میٹر"], ["For many labels every week. It needs a label printer connected to a computer.", "ہر ہفتے بہت سے لیبل ہوں تو۔ اس کے لیے کمپیوٹر سے جڑا لیبل پرنٹر چاہیے۔"]],
      ],
    },
    {
      title: ["Labels that the scanner reads the first time", "لیبل جو اسکینر پہلی بار میں پڑھ لے"],
      points: [
        ["Print at 100% or “Actual size”. A label made smaller by the printer is hard to read.", "پرنٹ 100% یا “Actual size” پر کریں۔ پرنٹر لیبل چھوٹا کر دے تو اسے پڑھنا مشکل ہوتا ہے۔"],
        ["Black on white only. Colours and shiny paper confuse the scanner.", "صرف سفید پر کالا۔ رنگ اور چمکدار کاغذ سے اسکینر کو مشکل ہوتی ہے۔"],
        ["Leave the white space on both sides of the lines. Do not cut into it.", "لکیروں کے دونوں طرف سفید جگہ رہنے دیں۔ اسے نہ کاٹیں۔"],
        ["On a bottle, stick it with the lines like a ladder, so they do not bend around.", "بوتل پر لیبل ایسے لگائیں کہ لکیریں سیڑھی کی طرح ہوں، تاکہ وہ گولائی میں نہ مڑیں۔"],
        ["Scan one before you print five hundred.", "پانچ سو نکالنے سے پہلے ایک کو اسکین کر کے دیکھ لیں۔"],
      ],
    },
    {
      title: ["Where barcode numbers come from", "بارکوڈ کا نمبر کہاں سے آتا ہے"],
      rows: [
        [["On a packet from a company", "کمپنی کے پیکٹ پر"], ["A 13-digit number that belongs to that product everywhere. Numbers given in Pakistan begin with 896. Use it as it is.", "13 ہندسوں کا نمبر جو ہر جگہ اسی چیز کا ہوتا ہے۔ پاکستان میں دیے گئے نمبر 896 سے شروع ہوتے ہیں۔ اسی کو استعمال کریں۔"]],
        [["On your own or loose goods", "اپنے یا کھلے مال پر"], ["Make one here. It begins with 2, which is kept for numbers a shop makes for itself, so it will not clash with a real product.", "یہاں بنا لیں۔ یہ 2 سے شروع ہوتا ہے، جو دکان کے اپنے نمبروں کے لیے رکھا گیا ہے، اس لیے کسی اصلی چیز کے نمبر سے نہیں ٹکراتا۔"]],
        [["To sell in other shops or marts", "دوسری دکانوں یا مارٹ میں بیچنے کے لیے"], ["Your product needs its own number from GS1, the body that gives them. A number made here is only for your own counter.", "آپ کی چیز کو GS1 سے اپنا نمبر لینا ہوگا، جو یہ نمبر دینے والا ادارہ ہے۔ یہاں بنا نمبر صرف آپ کے اپنے کاؤنٹر کے لیے ہے۔"]],
      ],
    },
    {
      title: ["The label is only half of it", "لیبل صرف آدھا کام ہے"],
      text: [
        "A barcode holds a number, not the name or the price. Software must know what the number means. In Tarazu, add the item once and print its label from the same page. From then on a scan puts it on the bill and takes it out of stock.",
        "بارکوڈ میں صرف نمبر ہوتا ہے، نام یا قیمت نہیں۔ نمبر کا مطلب سافٹ ویئر کو معلوم ہونا چاہیے۔ ترازو میں چیز ایک بار شامل کریں اور وہیں سے لیبل نکالیں۔ اس کے بعد اسکین کرتے ہی چیز بل پر آ جاتی ہے اور اسٹاک سے نکل جاتی ہے۔",
      ],
      next: [["Which scanner and printer to buy", "کون سا اسکینر اور پرنٹر لیں"], "/guides/barcode-scanner-and-printer"],
    },
  ],
  questions: [
    [
      ["Can I scan these labels with my phone?", "کیا یہ لیبل فون سے اسکین ہو سکتے ہیں؟"],
      ["Yes. In Tarazu the phone’s camera reads them. You do not have to buy a scanner to begin.", "جی ہاں۔ ترازو میں فون کا کیمرا انہیں پڑھ لیتا ہے۔ شروع کرنے کے لیے اسکینر خریدنا ضروری نہیں۔"],
    ],
    [
      ["If the price changes, do I need a new barcode?", "قیمت بدل جائے تو کیا نیا بارکوڈ چاہیے؟"],
      ["No. The barcode stays. Change the price in your software, and print a new sticker only if the old price is written on it.", "نہیں۔ بارکوڈ وہی رہتا ہے۔ سافٹ ویئر میں قیمت بدلیں، اور نیا اسٹیکر صرف تب نکالیں جب اس پر پرانی قیمت لکھی ہو۔"],
    ],
    [
      ["Can I put two different items on one sheet?", "کیا ایک شیٹ پر دو مختلف چیزیں آ سکتی ہیں؟"],
      ["Not here. This tool prints one item at a time.", "یہاں نہیں۔ یہ ٹول ایک وقت میں ایک ہی چیز کے لیبل نکالتا ہے۔"],
    ],
  ],
};
