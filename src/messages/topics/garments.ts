import type { Topic } from ".";

export const garments: Topic = {
  kind: "product",
  path: "/garments-shop-software",
  name: ["For clothes and shoe shops", "کپڑے اور جوتے کی دکان کے لیے"],
  short: ["Sizes and colours, price labels, exchanges, and cloth by the metre.", "سائز اور رنگ، قیمت کے لیبل، تبدیلی، اور کپڑا میٹر کے حساب سے۔"],
  title: ["Garments shop software: sizes, labels, returns | Tarazu", "گارمنٹس کی دکان کا سافٹ ویئر: سائز، لیبل، واپسی | ترازو"],
  description: [
    "Billing and stock software for garments, shoe and cloth shops in Pakistan. Stock for each size and colour, printed price labels, exchanges, and cloth by the metre. From {basic} a month.",
    "پاکستان میں گارمنٹس، جوتے اور کپڑے کی دکان کے لیے بل اور اسٹاک کا سافٹ ویئر۔ ہر سائز اور رنگ کا اسٹاک، قیمت کے لیبل، تبدیلی، اور کپڑا میٹر کے حساب سے۔ {basic} ماہانہ سے۔",
  ],
  headline: ["Software for clothes and shoe shops", "کپڑے اور جوتے کی دکان کا سافٹ ویئر"],
  answer: [
    "Tarazu is billing and stock software for garments, shoe and cloth shops in Pakistan. Each size and colour has its own stock and barcode, unstitched cloth sells by the metre, and a return goes back against the first bill. It costs from {basic} a month.",
    "ترازو پاکستان میں گارمنٹس، جوتے اور کپڑے کی دکان کے لیے بل اور اسٹاک کا سافٹ ویئر ہے۔ ہر سائز اور رنگ کا اپنا اسٹاک اور بارکوڈ ہوتا ہے، بغیر سلا کپڑا میٹر کے حساب سے بکتا ہے، اور واپسی اصل بل پر ہی لکھی جاتی ہے۔ قیمت {basic} ماہانہ سے شروع۔",
  ],
  picture: "today",
  parts: [
    {
      title: ["Every size and colour counted apart", "ہر سائز اور رنگ کی الگ گنتی"],
      text: [
        "Add the suit or shoe once, then add its sizes and colours under it. Each one has its own stock, barcode and price, so “Medium, blue” can run low while “Large, black” does not.",
        "سوٹ یا جوتا ایک بار شامل کریں، پھر اس کے نیچے سائز اور رنگ لکھیں۔ ہر ایک کا اپنا اسٹاک، بارکوڈ اور قیمت ہے، اس لیے پتہ رہتا ہے کہ “میڈیم، نیلا” ختم ہو رہا ہے اور “لارج، کالا” ابھی باقی ہے۔",
      ],
    },
    {
      title: ["A price label on goods that have none", "جس مال پر لیبل نہیں، اس پر آپ کا لیبل"],
      points: [
        ["Tarazu makes the barcode, and prints it with your shop’s name, the item and the price.", "ترازو بارکوڈ بناتا ہے، اور اسے دکان کے نام، چیز اور قیمت کے ساتھ پرنٹ کرتا ہے۔"],
        ["Print on a 50 × 25 mm label roll, or on an A4 sheet of 40 stickers from an ordinary printer.", "50 × 25 ملی میٹر کے لیبل رول پر نکالیں، یا عام پرنٹر سے 40 اسٹیکر والی اے 4 شیٹ پر۔"],
        ["At the counter, scan the label with a scanner or the phone’s camera.", "کاؤنٹر پر لیبل کو اسکینر یا فون کے کیمرے سے اسکین کریں۔"],
      ],
    },
    {
      title: ["Returns and exchanges", "واپسی اور تبدیلی"],
      steps: [
        ["Open the first bill by its number, or by the customer’s name or mobile.", "پہلا بل اس کے نمبر سے کھولیں، یا گاہک کے نام یا موبائل سے۔"],
        ["Choose what came back. Tarazu does not take back more than was sold.", "چنیں کہ کیا واپس آیا۔ جتنا بکا تھا، ترازو اس سے زیادہ واپس نہیں لیتا۔"],
        ["Say if it can be sold again. A damaged piece does not go back into stock.", "بتائیں کہ دوبارہ بک سکتا ہے یا نہیں۔ خراب چیز اسٹاک میں واپس نہیں جاتی۔"],
        ["Give the money back, or take it off their udhaar. For an exchange, make a new bill for the new piece.", "پیسے واپس کریں، یا ادھار سے کم کر دیں۔ تبدیلی کے لیے نئی چیز کا نیا بل بنائیں۔"],
      ],
    },
    {
      title: ["Discounts you can trace", "رعایت جس کا حساب رہے"],
      text: [
        "Give rupees or a percent off, on one piece or on the whole bill. The receipt shows it, and the profit counts it. On Mid and Pro, a report lists every discount and who gave it.",
        "روپے یا فیصد میں رعایت دیں، ایک چیز پر یا پورے بل پر۔ یہ رسید پر نظر آتی ہے اور منافع میں گنی جاتی ہے۔ مڈ اور پرو پلان میں ایک رپورٹ ہر رعایت دکھاتی ہے، اور یہ بھی کہ کس نے دی۔",
      ],
    },
    {
      title: ["When the shop grows", "جب دکان بڑھے"],
      rows: [
        [["Wholesale customers", "ہول سیل گاہک"], ["Their own price list. In Mid and Pro.", "ان کی اپنی ریٹ لسٹ۔ مڈ اور پرو پلان میں۔"]],
        [["A second branch", "دوسری برانچ"], ["Its own stock, and transfers between the two. In Mid and Pro.", "اس کا اپنا اسٹاک، اور دونوں کے درمیان منتقلی۔ مڈ اور پرو پلان میں۔"]],
        [["Which design does not sell", "کون سا ڈیزائن نہیں بک رہا"], ["A report of stock that did not move. In Mid and Pro.", "اس مال کی رپورٹ جو نہیں بکا۔ مڈ اور پرو پلان میں۔"]],
        [["Orders from home", "گھر بیٹھے آرڈر"], ["Your own online store, with the same items and stock. In Pro.", "آپ کا اپنا آن لائن اسٹور، انہی اشیاء اور اسی اسٹاک کے ساتھ۔ پرو پلان میں۔"]],
      ],
    },
  ],
  questions: [
    [
      ["Can I sell cloth by the gaz?", "کیا کپڑا گز کے حساب سے بیچ سکتا ہوں؟"],
      [
        "Cloth is sold by the metre or the foot. There is no separate unit for a gaz, so set the item to foot and sell one gaz as 3 feet.",
        "کپڑا میٹر یا فٹ کے حساب سے بکتا ہے۔ گز کی الگ اکائی نہیں، اس لیے چیز کو فٹ پر رکھیں اور ایک گز کو 3 فٹ لکھیں۔",
      ],
    ],
    [
      ["Does it keep tailoring orders and measurements?", "کیا یہ سلائی کے آرڈر اور ناپ رکھتا ہے؟"],
      ["No. Tarazu sells ready goods and cloth. It has no measurements or stitching orders.", "نہیں۔ ترازو تیار مال اور کپڑا بیچنے کے لیے ہے۔ اس میں ناپ یا سلائی کے آرڈر نہیں۔"],
    ],
    [
      ["Can two people make bills in the Eid rush?", "عید کے رش میں کیا دو لوگ بل بنا سکتے ہیں؟"],
      [
        "Yes, on Mid with {midUsers} logins or Pro with up to {proUsers}. A bill can also be put on hold while the customer tries another size.",
        "جی ہاں، مڈ پلان میں {midUsers} لاگ ان ہیں اور پرو میں {proUsers} تک۔ گاہک دوسرا سائز دیکھ رہا ہو تو بل روک بھی سکتے ہیں۔",
      ],
    ],
    [
      ["Does it work for shoes and cosmetics too?", "کیا یہ جوتوں اور کاسمیٹکس کے لیے بھی ہے؟"],
      [
        "Yes. A shoe size or a lipstick shade is added in the same way as the size or colour of a suit.",
        "جی ہاں۔ جوتے کا سائز یا لپ اسٹک کا شیڈ بھی اسی طرح شامل ہوتا ہے جیسے سوٹ کا سائز یا رنگ۔",
      ],
    ],
  ],
};
