import type { Topic } from ".";

export const billTool: Topic = {
  kind: "tool",
  path: "/tools/bill-maker",
  name: ["Bill maker", "بل بنائیں"],
  short: ["A bill or cash memo in Urdu or English, to print or send.", "اردو یا انگریزی میں بل یا کیش میمو، پرنٹ کریں یا بھیجیں۔"],
  title: ["Free bill maker online: cash memo and receipt in Urdu", "مفت بل بنائیں: آن لائن کیش میمو اور رسید، اردو میں"],
  description: [
    "Make a bill, cash memo or receipt with your shop’s name. Print it, save it as a PDF or send it on WhatsApp. Free, no login, in Urdu and English, for 80 mm, 58 mm and A4 paper.",
    "اپنی دکان کے نام سے بل، کیش میمو یا رسید بنائیں۔ پرنٹ کریں، PDF بنائیں یا واٹس ایپ پر بھیجیں۔ مفت، بغیر لاگ ان، اردو اور انگریزی میں، 80 اور 58 ملی میٹر اور اے 4 کاغذ کے لیے۔",
  ],
  headline: ["Free bill maker, in Urdu or English", "مفت بل بنائیں، اردو یا انگریزی میں"],
  answer: [
    "Write your shop’s name and what you sold. The total and the change are worked out for you. Then print the bill, save it as a PDF, or send it on WhatsApp. It is free and needs no login.",
    "دکان کا نام اور جو چیزیں بیچیں وہ لکھیں۔ کل رقم اور بقایا خود نکل آئے گا۔ پھر بل پرنٹ کریں، PDF بنا لیں، یا واٹس ایپ پر بھیج دیں۔ یہ مفت ہے اور لاگ ان نہیں مانگتا۔",
  ],
  tool: "bill",
  parts: [
    {
      title: ["What a good bill has on it", "اچھے بل پر کیا لکھا ہو"],
      rows: [
        [["Your shop", "آپ کی دکان"], ["Name, address and mobile number, so the customer can find you again.", "نام، پتہ اور موبائل نمبر، تاکہ گاہک دوبارہ آپ تک پہنچ سکے۔"]],
        [["Number and date", "نمبر اور تاریخ"], ["A new number for every bill, in order. It settles any argument about a return.", "ہر بل کا نیا نمبر، ترتیب سے۔ واپسی پر بحث اسی سے ختم ہوتی ہے۔"]],
        [["Each item", "ہر چیز"], ["Its name, how many, the price of one, and the amount.", "اس کا نام، کتنے عدد، ایک کی قیمت، اور کل رقم۔"]],
        [["The total", "کل رقم"], ["After discount, with the cash received and the change given.", "رعایت کے بعد، وصول شدہ نقد اور واپس کیے گئے پیسوں کے ساتھ۔"]],
        [["What is still owed", "کتنا باقی ہے"], ["If the customer pays a part, write the rest. Do not leave it to memory.", "گاہک کچھ رقم دے تو باقی لکھیں۔ یاد پر نہ چھوڑیں۔"]],
      ],
    },
    {
      title: ["Cash memo, bill, receipt, invoice", "کیش میمو، بل، رسید اور انوائس"],
      rows: [
        [["Cash memo", "کیش میمو"], ["For a sale that is paid at once.", "اس فروخت کے لیے جس کے پیسے اسی وقت مل گئے۔"]],
        [["Bill", "بل"], ["A list of what was sold and how much is due.", "کیا بکا اور کتنی رقم بنتی ہے، اس کی لسٹ۔"]],
        [["Receipt (raseed)", "رسید"], ["Proof that you received the money.", "اس بات کا ثبوت کہ رقم آپ کو مل گئی۔"]],
        [["Invoice", "انوائس"], ["A bill to another business, often paid later. A sales tax invoice also needs both registration numbers and the tax, so this tool is not for that.", "کسی دوسرے کاروبار کو دیا گیا بل، جو اکثر بعد میں ادا ہوتا ہے۔ سیلز ٹیکس انوائس پر دونوں کے رجسٹریشن نمبر اور ٹیکس بھی لازمی ہے، اس لیے یہ ٹول اس کے لیے نہیں۔"]],
      ],
    },
    {
      title: ["Save the bill as a PDF on a phone", "فون پر بل کی PDF بنائیں"],
      steps: [
        ["Press “Print or save as PDF”.", "“پرنٹ یا PDF” دبائیں۔"],
        ["At the top, where the printer’s name is, choose “Save as PDF”.", "اوپر جہاں پرنٹر کا نام ہے، وہاں “Save as PDF” چنیں۔"],
        ["Save it, and send the file to anyone from your phone’s files.", "محفوظ کریں، اور فون کی فائلوں سے جسے چاہیں بھیج دیں۔"],
      ],
    },
    {
      title: ["When a bill maker is not enough", "جب صرف بل بنانا کافی نہ ہو"],
      text: [
        "This tool forgets a bill when you start the next one. It does not count your stock or remember who owes you. If you make more than a few bills a day, let the software keep them: each bill is saved, stock goes down and the udhaar is written by itself.",
        "نیا بل شروع کرتے ہی یہ ٹول پچھلا بل بھول جاتا ہے۔ یہ نہ اسٹاک گنتا ہے اور نہ یاد رکھتا ہے کہ کس نے کتنا دینا ہے۔ اگر دن میں چند سے زیادہ بل بنتے ہیں تو یہ کام سافٹ ویئر پر چھوڑیں: ہر بل محفوظ، اسٹاک خود کم، اور ادھار خود لکھا ہوا۔",
      ],
      next: [["See what the software does", "دیکھیں سافٹ ویئر کیا کرتا ہے"], "/pos-software-pakistan"],
    },
  ],
  questions: [
    [
      ["Is it really free?", "کیا یہ واقعی مفت ہے؟"],
      ["Yes, for as many bills as you like, without a login. The bill has one small line at the bottom with our name.", "جی ہاں، جتنے چاہیں بل بنائیں، بغیر لاگ ان۔ بل کے نیچے صرف ایک چھوٹی لائن میں ہمارا نام ہوتا ہے۔"],
    ],
    [
      ["Can you see my bills?", "کیا آپ میرے بل دیکھ سکتے ہیں؟"],
      ["No. What you write is not sent to us. Your shop’s name and number stay on your own device for next time.", "نہیں۔ جو آپ لکھتے ہیں وہ ہمارے پاس نہیں آتا۔ دکان کا نام اور نمبر اگلی بار کے لیے آپ ہی کی ڈیوائس میں رہتے ہیں۔"],
    ],
    [
      ["Does it print on a thermal printer?", "کیا تھرمل پرنٹر پر نکلے گا؟"],
      ["Yes, on 80 mm or 58 mm paper, if your phone or computer can already print to that printer.", "جی ہاں، 80 یا 58 ملی میٹر کاغذ پر، اگر آپ کا فون یا کمپیوٹر اس پرنٹر پر پہلے سے پرنٹ کر سکتا ہے۔"],
    ],
    [
      ["Is this bill valid for FBR?", "کیا یہ بل FBR کے لیے چلے گا؟"],
      ["No. It is an ordinary shop bill. It is not a sales tax invoice and is not sent to FBR.", "نہیں۔ یہ دکان کا عام بل ہے۔ یہ سیلز ٹیکس انوائس نہیں اور FBR کو نہیں جاتا۔"],
    ],
  ],
};
