import type { Topic } from ".";

export const inventory: Topic = {
  kind: "product",
  path: "/inventory-software-pakistan",
  name: ["Inventory software", "اسٹاک کا سافٹ ویئر"],
  short: ["Stock that moves with every bill, and what to buy next.", "ہر بل کے ساتھ بدلتا اسٹاک، اور آگے کیا خریدنا ہے۔"],
  title: ["Inventory software in Pakistan: price and stock control | Tarazu", "پاکستان میں اسٹاک کا سافٹ ویئر: قیمت اور پورا حساب | ترازو"],
  description: [
    "Stock software for shops in Pakistan. Every sale takes out, every purchase adds, and each correction has a reason. Low stock list, cartons and kilos, Excel. From {basic} a month.",
    "پاکستان کی دکانوں کے لیے اسٹاک کا سافٹ ویئر۔ ہر فروخت پر کم، ہر خریداری پر زیادہ، اور ہر درستی وجہ کے ساتھ۔ ختم ہوتے مال کی لسٹ، کارٹن اور کلو، ایکسل۔ {basic} ماہانہ سے۔",
  ],
  headline: ["Inventory software for shops in Pakistan", "پاکستان کی دکانوں کے لیے اسٹاک کا سافٹ ویئر"],
  answer: [
    "Inventory software tells you how much of each item you have, what it cost you, and what to buy next. In Tarazu the stock moves by itself: a sale takes out, a purchase adds, and a correction needs a reason. It works on a phone or a computer, and costs from {basic} a month.",
    "اسٹاک کا سافٹ ویئر بتاتا ہے کہ ہر چیز کتنی ہے، آپ کو کتنے کی پڑی، اور آگے کیا خریدنا ہے۔ ترازو میں اسٹاک خود بدلتا ہے: فروخت پر کم، خریداری پر زیادہ، اور درستی صرف وجہ کے ساتھ۔ فون پر بھی چلتا ہے اور کمپیوٹر پر بھی، {basic} ماہانہ سے۔",
  ],
  picture: "stock",
  parts: [
    {
      title: ["Nobody can type a new stock figure", "اسٹاک کا ہندسہ کوئی اپنی مرضی سے نہیں لکھ سکتا"],
      text: [
        "Tarazu keeps no stock number that can be wrong. It adds and takes away the real records each time you look. So when a figure surprises you, you can open the item and see every movement behind it.",
        "ترازو اسٹاک کا کوئی الگ ہندسہ نہیں رکھتا جو غلط ہو جائے۔ آپ جب بھی دیکھیں، وہ اصل ریکارڈ سے جمع تفریق کرتا ہے۔ اس لیے کوئی ہندسہ عجیب لگے تو چیز کھول کر ہر حرکت دیکھ سکتے ہیں۔",
      ],
      rows: [
        [["Adds to stock", "اسٹاک بڑھاتا ہے"], ["Opening stock, purchases, returns from customers, goods from another branch", "ابتدائی اسٹاک، خریداری، گاہک کی واپسی، دوسری برانچ سے آیا مال"]],
        [["Takes from stock", "اسٹاک گھٹاتا ہے"], ["Sales, returns to the supplier, goods sent to another branch", "فروخت، سپلائر کو واپسی، دوسری برانچ کو بھیجا مال"]],
        [["Needs a reason", "وجہ لکھنی پڑتی ہے"], ["Damaged or expired, lost or stolen, used in the shop or home, found extra, counted by hand", "خراب یا ایکسپائر، گم یا چوری، دکان یا گھر میں استعمال، فالتو ملا، ہاتھ سے گنا"]],
      ],
    },
    {
      title: ["What you see at any moment", "کسی بھی وقت کیا نظر آتا ہے"],
      points: [
        ["The stock of every item in pieces, cartons, kilos, litres or metres.", "ہر چیز کا اسٹاک عدد، کارٹن، کلو، لیٹر یا میٹر میں۔"],
        ["A list of what is running low. You choose the warning level for each item.", "جو چیزیں ختم ہو رہی ہیں ان کی لسٹ۔ ہر چیز کی حد آپ طے کرتے ہیں۔"],
        ["How much money is standing on your shelves, at cost and at sale price.", "شیلف پر کتنے پیسے کا مال ہے، لاگت پر بھی اور قیمتِ فروخت پر بھی۔"],
        ["What did not sell, and what was damaged or lost and its cost. In Mid and Pro.", "کیا نہیں بکا، اور کیا خراب یا گم ہوا اور کتنے کا تھا۔ مڈ اور پرو پلان میں۔"],
        ["Two branches, or a shop and a godown set up as a branch, with transfers between them. In Mid and Pro.", "دو برانچیں، یا دکان اور گودام (بطور برانچ)، اور ان کے درمیان منتقلی۔ مڈ اور پرو پلان میں۔"],
      ],
    },
    {
      title: ["When should you buy again?", "دوبارہ کب خریدیں؟"],
      text: [
        "Set the warning level like this: how many you sell in a day, times the days your supplier takes, plus two days to be safe.",
        "حد اس طرح رکھیں: دن میں کتنے بکتے ہیں، ضرب سپلائر کتنے دن میں مال دیتا ہے، اور احتیاط کے لیے دو دن اور۔",
      ],
      table: [
        [["Item", "چیز"], ["Sold in a day", "روز کی فروخت"], ["Supplier comes in", "سپلائر آتا ہے"], ["Warn me at", "حد"]],
        [["Milk, small box", "دودھ، چھوٹا ڈبہ"], ["24", "24 عدد"], ["1 day", "1 دن میں"], ["72", "72 عدد"]],
        [["Washing soap", "کپڑے دھونے کا صابن"], ["6", "6 عدد"], ["5 days", "5 دن میں"], ["42", "42 عدد"]],
        [["Tea, packet", "چائے، پیکٹ"], ["3", "3 عدد"], ["10 days", "10 دن میں"], ["36", "36 عدد"]],
      ],
    },
    {
      title: ["Count your stock without closing the shop", "دکان بند کیے بغیر اسٹاک گنیں"],
      steps: [
        ["Count one shelf a day, in the quiet hour. A small shop is done in two weeks.", "روز ایک شیلف گنیں، جب رش کم ہو۔ چھوٹی دکان دو ہفتے میں پوری ہو جاتی ہے۔"],
        ["For each item choose “I counted it” and write the real number. Tarazu works out the difference.", "ہر چیز پر “میں نے گنا ہے” چنیں اور اصل تعداد لکھیں۔ فرق ترازو خود نکالتا ہے۔"],
        ["Look at what is short again and again. It means a sale without a bill, a wrong unit, or a thief.", "دیکھیں کہ کون سی چیز بار بار کم نکلتی ہے۔ مطلب ہے بغیر بل کی فروخت، غلط یونٹ، یا چوری۔"],
        ["Then begin again with the first shelf.", "پھر پہلی شیلف سے دوبارہ شروع کریں۔"],
      ],
    },
    {
      title: ["Excel or software?", "ایکسل یا سافٹ ویئر؟"],
      table: [
        [["To compare", "موازنہ"], ["Excel sheet", "ایکسل شیٹ"], ["Software", "سافٹ ویئر"]],
        [["Good for", "کس کے لیے اچھا"], ["Up to about 100 items and one person", "تقریباً 100 چیزوں تک، ایک شخص"], ["Many items, or more than one person", "زیادہ چیزیں، یا ایک سے زیادہ لوگ"]],
        [["After a sale", "فروخت کے بعد"], ["You take it out by hand", "آپ ہاتھ سے کم کرتے ہیں"], ["The bill takes it out", "بل خود کم کر دیتا ہے"]],
        [["If a figure is wrong", "ہندسہ غلط ہو تو"], ["Nobody knows who changed it", "پتہ نہیں چلتا کس نے بدلا"], ["Every movement is on record", "ہر حرکت ریکارڈ میں ہے"]],
        [["Cost", "قیمت"], ["Free, but it takes your evening", "مفت، لیکن آپ کی شام لیتا ہے"], ["From {basic} a month", "{basic} ماہانہ سے"]],
      ],
    },
    {
      title: ["What it does not do", "یہ کیا نہیں کرتا"],
      limits: [
        ["It does not follow batch numbers, expiry dates or IMEI numbers.", "یہ بیچ نمبر، ایکسپائری تاریخ یا IMEI نمبر نہیں رکھتا۔"],
        ["It is not for a factory. It does not turn raw material into a finished product.", "یہ فیکٹری کے لیے نہیں۔ اس میں کچے مال سے تیار مال بننے کا حساب نہیں۔"],
      ],
    },
  ],
  questions: [
    [
      ["What does inventory software cost in Pakistan?", "پاکستان میں اسٹاک کا سافٹ ویئر کتنے کا ہے؟"],
      [
        "Ask each seller for three figures: the set-up fee, the monthly price, and the price for one more person. Ours are nothing, {basic} for one person, and {mid} for two people and two branches.",
        "ہر بیچنے والے سے تین رقمیں پوچھیں: شروع کی فیس، ماہانہ قیمت، اور ایک اور شخص کی قیمت۔ ہماری یہ ہیں: شروع کی فیس نہیں، ایک شخص کے لیے {basic}، اور دو لوگوں اور دو برانچوں کے لیے {mid}۔",
      ],
    ],
    [
      ["Can I bring my stock from Excel?", "کیا میں اپنا اسٹاک ایکسل سے لا سکتا ہوں؟"],
      [
        "Yes. One row for each item, with its name and sale price. You can add the Urdu name, category, brand, unit, barcode, stock and cost.",
        "جی ہاں۔ ہر چیز کی ایک لائن، نام اور قیمتِ فروخت کے ساتھ۔ چاہیں تو اردو نام، قسم، برانڈ، یونٹ، بارکوڈ، اسٹاک اور لاگت بھی۔",
      ],
    ],
    [
      ["I bought at two prices. Which cost is used?", "میں نے دو ریٹ پر خریدا۔ کون سی لاگت گنی جاتی ہے؟"],
      [
        "The older goods first. If 10 came at Rs 100 and then 10 at Rs 120, the first ten you sell cost Rs 100 each. If you enter a purchase late, the profit corrects itself.",
        "پہلے آیا ہوا مال پہلے۔ 10 عدد 100 روپے کے آئے، پھر 10 عدد 120 کے، تو پہلے بکنے والے دس کی لاگت 100 روپے فی عدد گنی جاتی ہے۔ خریداری بعد میں لکھیں تو منافع خود درست ہو جاتا ہے۔",
      ],
    ],
    [
      ["Is it good for a wholesaler?", "کیا یہ ہول سیلر کے لیے ٹھیک ہے؟"],
      [
        "Yes. Price lists for different customers come in Mid. Order booking and delivery for a distributor come in Pro.",
        "جی ہاں۔ مختلف گاہکوں کی الگ ریٹ لسٹ مڈ پلان میں ہے۔ ڈسٹری بیوٹر کے لیے آرڈر بکنگ اور ڈیلیوری پرو پلان میں ہے۔",
      ],
    ],
  ],
};
