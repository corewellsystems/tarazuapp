import type { Topic } from ".";

export const onlineStore: Topic = {
  kind: "product",
  path: "/online-store-for-shops",
  name: ["Online store", "آن لائن اسٹور"],
  short: ["Your own order page, with the stock you already have.", "آرڈر کا آپ کا اپنا صفحہ، اسی اسٹاک کے ساتھ۔"],
  title: ["Online store for retail shops in Pakistan, no commission | Tarazu", "اپنی دکان کا آن لائن اسٹور بنائیں، بغیر کمیشن | ترازو"],
  description: [
    "Give your retail shop its own online store. Customers order from their phone and pay cash on delivery, and stock stays together with the counter. No commission, no website to build.",
    "اپنی دکان کا اپنا آن لائن اسٹور بنائیں۔ گاہک فون سے آرڈر کرے، سامان ملنے پر نقد دے، اور اسٹاک کاؤنٹر کے ساتھ ایک رہے۔ نہ کمیشن، نہ ویب سائٹ بنوانے کی ضرورت۔",
  ],
  headline: ["An online store for the shop you already have", "جو دکان ہے، اسی کا آن لائن اسٹور"],
  answer: [
    "With Tarazu’s Pro plan your shop gets its own order page, such as tarazuapp.com/shop/bismillah. It shows the items, prices and stock you already have. Customers order from their phone and pay in cash when it arrives. We take no commission on orders. Pro costs {pro} a month.",
    "ترازو کے پرو پلان میں آپ کی دکان کو آرڈر کا اپنا صفحہ ملتا ہے، جیسے tarazuapp.com/shop/bismillah۔ اس پر وہی چیزیں، قیمتیں اور اسٹاک ہوتا ہے جو دکان میں ہے۔ گاہک فون سے آرڈر کرتا ہے اور سامان ملنے پر نقد دیتا ہے۔ ہم آرڈر پر کوئی کمیشن نہیں لیتے۔ پرو پلان {pro} ماہانہ ہے۔",
  ],
  picture: "today",
  parts: [
    {
      title: ["How an order comes and goes", "آرڈر کیسے آتا اور جاتا ہے"],
      steps: [
        ["Choose which of your items show online, and give each a picture.", "چنیں کہ کون سی چیزیں آن لائن نظر آئیں، اور ہر ایک کی تصویر لگائیں۔"],
        ["Send the store’s link on WhatsApp, or put it on your Facebook page.", "اسٹور کا لنک واٹس ایپ پر بھیجیں، یا اپنے فیس بک پیج پر لگائیں۔"],
        ["The customer fills a basket and writes a name, mobile and address. They need no app and no login.", "گاہک ٹوکری بھرتا ہے اور نام، موبائل اور پتہ لکھتا ہے۔ اسے نہ ایپ چاہیے نہ لاگ ان۔"],
        ["The order shows in your Tarazu. Confirm it on WhatsApp and send it.", "آرڈر آپ کے ترازو میں آ جاتا ہے۔ واٹس ایپ پر پکا کریں اور بھیج دیں۔"],
        ["Press “Delivered” when the money comes. The bill is made, the stock goes down and the profit is counted.", "پیسے آنے پر “پہنچ گیا” دبائیں۔ بل بن جاتا ہے، اسٹاک کم ہوتا ہے اور منافع گنا جاتا ہے۔"],
      ],
    },
    {
      title: ["What you decide", "آپ کیا طے کرتے ہیں"],
      rows: [
        [["Delivery charges", "ڈیلیوری چارجز"], ["One amount for every order, or free.", "ہر آرڈر کی ایک رقم، یا مفت۔"]],
        [["Free delivery", "مفت ڈیلیوری"], ["From the order size you choose, such as Rs 2,000.", "جتنے کے آرڈر سے آپ چاہیں، جیسے 2,000 روپے۔"]],
        [["Smallest order", "کم از کم آرڈر"], ["So nobody sends for one packet of salt.", "تاکہ کوئی صرف نمک کا ایک پیکٹ نہ منگوائے۔"]],
        [["Its look", "اسٹور کی شکل"], ["Your name, logo, a large picture and a colour.", "آپ کا نام، لوگو، ایک بڑی تصویر اور رنگ۔"]],
        [["Open or closed", "کھلا یا بند"], ["One switch, for Eid or when the rider is away.", "ایک بٹن، عید پر یا جب رائیڈر نہ ہو۔"]],
      ],
    },
    {
      title: ["Your own store, a marketplace, or WhatsApp?", "اپنا اسٹور، مارکیٹ پلیس، یا واٹس ایپ؟"],
      table: [
        [["To compare", "موازنہ"], ["Your own store", "اپنا اسٹور"], ["A marketplace", "مارکیٹ پلیس"], ["WhatsApp or Facebook", "واٹس ایپ یا فیس بک"]],
        [["Commission", "کمیشن"], ["None", "کوئی نہیں"], ["Usually a part of every sale", "عام طور پر ہر فروخت میں سے"], ["None", "کوئی نہیں"]],
        [["Who finds you", "کون آپ تک پہنچتا ہے"], ["People you send the link to", "جنہیں آپ لنک بھیجیں"], ["The marketplace’s visitors", "مارکیٹ پلیس کے گاہک"], ["Your contacts and followers", "آپ کے جاننے والے اور فالوور"]],
        [["Prices and stock", "قیمت اور اسٹاک"], ["The same as your counter", "وہی جو کاؤنٹر پر ہے"], ["Changed by hand", "ہاتھ سے بدلنا پڑتا ہے"], ["Asked in every chat", "ہر چیٹ میں پوچھا جاتا ہے"]],
        [["Writing the order", "آرڈر لکھنا"], ["The customer does it", "گاہک خود لکھتا ہے"], ["The customer does it", "گاہک خود لکھتا ہے"], ["You do it, line by line", "آپ لکھتے ہیں، ایک ایک چیز"]],
      ],
    },
    {
      title: ["Getting the first twenty orders", "پہلے بیس آرڈر کیسے آئیں"],
      points: [
        ["Begin with thirty items you never run out of. A store full of “Sold out” sends people away.", "ان تیس چیزوں سے شروع کریں جو کبھی ختم نہیں ہوتیں۔ “ختم ہو گیا” سے بھرا اسٹور گاہک بھگا دیتا ہے۔"],
        ["Take the pictures in daylight on a plain cloth. One clear picture is enough.", "تصویر دن کی روشنی میں سادہ کپڑے پر لیں۔ ایک صاف تصویر کافی ہے۔"],
        ["Tell the customers you already have. Put the link in your WhatsApp status and on the shop’s bag.", "پہلے اپنے موجودہ گاہکوں کو بتائیں۔ لنک واٹس ایپ اسٹیٹس اور دکان کے تھیلے پر لگائیں۔"],
        ["Deliver only near you at first, and keep the time you promise.", "شروع میں صرف قریب ڈیلیوری کریں، اور جو وقت دیں اس پر پہنچیں۔"],
        ["Confirm every order on WhatsApp before you send it. Some cash orders are not serious.", "بھیجنے سے پہلے ہر آرڈر واٹس ایپ پر پکا کریں۔ نقد والے کچھ آرڈر سنجیدہ نہیں ہوتے۔"],
      ],
    },
    {
      title: ["What it does not do yet", "ابھی کیا نہیں کرتا"],
      limits: [
        ["It takes no card or wallet payment on the page. The customer pays on delivery, or sends it to your own account.", "صفحے پر کارڈ یا والٹ سے ادائیگی نہیں ہوتی۔ گاہک سامان ملنے پر دیتا ہے، یا آپ کے اکاؤنٹ میں بھیجتا ہے۔"],
        ["It has no address of its own such as yourshop.com. It is tarazuapp.com/shop/ and your name.", "اس کا الگ پتہ نہیں ہوتا، جیسے yourshop.com۔ یہ tarazuapp.com/shop/ اور آپ کا نام ہے۔"],
        ["It does not book a courier. For another city you do that yourself.", "یہ کوریئر بک نہیں کرتا۔ دوسرے شہر کے لیے یہ آپ خود کرتے ہیں۔"],
      ],
    },
  ],
  questions: [
    [
      ["How do I make an online store in Pakistan?", "پاکستان میں آن لائن اسٹور کیسے بنائیں؟"],
      [
        "Open a shop on this website, add your items with pictures, then go to Online store, choose a name for the address and open it. It works on the same evening. You do not need a developer or a domain.",
        "اس ویب سائٹ پر دکان کھولیں، تصویر کے ساتھ چیزیں شامل کریں، پھر “آن لائن اسٹور” میں جا کر پتے کا نام چنیں اور اسے کھول دیں۔ اسی شام چل پڑتا ہے۔ نہ ڈیولپر چاہیے نہ ڈومین۔",
      ],
    ],
    [
      ["What does it cost?", "یہ کتنے کا ہے؟"],
      ["It is in the Pro plan, {pro} a month, together with everything else. There is no commission on orders. You can try it in the {days} free days.", "یہ پرو پلان میں ہے، {pro} ماہانہ، باقی ہر چیز کے ساتھ۔ آرڈر پر کوئی کمیشن نہیں۔ {days} مفت دنوں میں آزما سکتے ہیں۔"],
    ],
    [
      ["What if the last piece is sold in the shop?", "اگر آخری چیز دکان میں بک جائے تو؟"],
      ["The store shows it as sold out at once, because both read the same stock.", "اسٹور پر وہ فوراً “ختم ہو گیا” نظر آتی ہے، کیونکہ دونوں ایک ہی اسٹاک دیکھتے ہیں۔"],
    ],
    [
      ["Can the customer see where the order is?", "کیا گاہک دیکھ سکتا ہے کہ آرڈر کہاں ہے؟"],
      ["Yes. Every order has its own link that shows placed, confirmed, on the way or delivered.", "جی ہاں۔ ہر آرڈر کا اپنا لنک ہے، جس پر نظر آتا ہے کہ آرڈر ہو گیا، پکا ہوا، راستے میں ہے یا پہنچ گیا۔"],
    ],
  ],
};
