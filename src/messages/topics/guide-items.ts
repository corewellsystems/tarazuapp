import type { Topic } from ".";

export const itemsGuide: Topic = {
  kind: "guide",
  path: "/guides/karyana-store-items-list",
  name: ["Karyana store items list", "کریانہ اسٹور کے سامان کی لسٹ"],
  short: ["{storeItems} items in English and Urdu, for Excel or print.", "{storeItems} چیزیں اردو اور انگریزی میں، ایکسل یا پرنٹ کے لیے۔"],
  title: ["Karyana store items list in Urdu and English, with Excel", "کریانہ اسٹور کے سامان کی لسٹ، اردو اور انگریزی میں، ایکسل کے ساتھ"],
  description: [
    "{storeItems} items a karyana (kiryana) store in Pakistan sells, shelf by shelf, in English and Urdu. Search it, print it, or save it in Excel. With what to buy first for a new store.",
    "پاکستان کے کریانہ اسٹور میں بکنے والی {storeItems} چیزیں، شیلف کے حساب سے، اردو اور انگریزی میں۔ تلاش کریں، پرنٹ کریں یا ایکسل میں لیں۔ ساتھ یہ کہ نئی دکان میں پہلے کیا خریدیں۔",
  ],
  headline: ["Karyana store items list, in English and Urdu", "کریانہ اسٹور کے سامان کی لسٹ، اردو اور انگریزی میں"],
  answer: [
    "This list has {storeItems} items that a karyana store in Pakistan usually sells, from atta, daal and ghee to soap and stationery. Use it to stock a new shop, to see what yours is missing, or as a ready item list for your software.",
    "اس لسٹ میں {storeItems} چیزیں ہیں جو پاکستان کے کریانہ اسٹور میں عام طور پر بکتی ہیں، آٹا، دال اور گھی سے لے کر صابن اور اسٹیشنری تک۔ نئی دکان کا مال لینے کے لیے، یہ دیکھنے کے لیے کہ آپ کے پاس کیا نہیں، یا سافٹ ویئر کی تیار لسٹ کے طور پر استعمال کریں۔",
  ],
  tool: "storeItems",
  parts: [
    {
      title: ["A new store: what to buy first", "نئی دکان: پہلے کیا خریدیں"],
      steps: [
        ["First what every house needs each day: atta, sugar, rice, daal, ghee and oil, tea, milk, eggs, bread, salt, red chilli, haldi, soap and washing powder.", "سب سے پہلے وہ جو ہر گھر کو روز چاہیے: آٹا، چینی، چاول، دال، گھی اور تیل، چائے، دودھ، انڈے، ڈبل روٹی، نمک، لال مرچ، ہلدی، صابن اور واشنگ پاؤڈر۔"],
        ["Then small packs that sell for a few rupees: biscuits, chips, toffees, shampoo and tea sachets. They bring children and daily visitors.", "پھر چند روپے والے چھوٹے پیکٹ: بسکٹ، چپس، ٹافیاں، شیمپو اور چائے کے ساشے۔ ان سے بچے اور روز کے گاہک آتے ہیں۔"],
        ["Buy a little of many things, not a lot of a few. In the first month you do not yet know your mohalla.", "بہت سی چیزیں تھوڑی تھوڑی لیں، تھوڑی چیزیں زیادہ نہیں۔ پہلے مہینے میں آپ کو اپنے محلے کی پسند معلوم نہیں ہوتی۔"],
        ["Keep a copy at the counter. Write down everything people ask for that you do not have. That is your next order.", "کاؤنٹر پر ایک کاپی رکھیں۔ لوگ جو مانگیں اور آپ کے پاس نہ ہو، وہ لکھتے جائیں۔ یہی آپ کا اگلا آرڈر ہے۔"],
        ["After a month, order less of what stood still, and more of what finished twice.", "ایک مہینے بعد جو نہیں بکا وہ کم منگوائیں، اور جو دو بار ختم ہوا وہ زیادہ۔"],
      ],
    },
    {
      title: ["Where to put things", "کون سی چیز کہاں رکھیں"],
      points: [
        ["What sells all day goes within an arm’s reach of the counter.", "جو سارا دن بکتا ہے وہ کاؤنٹر سے ہاتھ بھر کے فاصلے پر۔"],
        ["Keep soap, phenyl and washing powder far from tea, atta and rice. They take the smell.", "صابن، فینائل اور واشنگ پاؤڈر کو چائے، آٹے اور چاول سے دور رکھیں۔ ان میں بو چلی جاتی ہے۔"],
        ["Sacks go on wood, not on the floor, and not against a damp wall.", "بوریاں لکڑی کے تختے پر رکھیں، فرش پر نہیں، اور گیلی دیوار سے ہٹا کر۔"],
        ["New stock goes behind the old, so that the old is sold first.", "نیا مال پرانے کے پیچھے رکھیں، تاکہ پرانا پہلے بکے۔"],
      ],
    },
    {
      title: ["Why there are no rates here", "یہاں ریٹ کیوں نہیں لکھے"],
      text: [
        "Prices change from week to week and from city to city, so a printed rate would soon be wrong. Take the government’s rates from your district’s official price list, and the rest from your supplier’s bill. To set your own price, begin with your cost.",
        "قیمتیں ہر ہفتے اور ہر شہر میں بدلتی ہیں، اس لیے یہاں لکھا ریٹ جلد غلط ہو جاتا۔ سرکاری ریٹ اپنے ضلع کی سرکاری ریٹ لسٹ سے لیں، اور باقی اپنے سپلائر کے بل سے۔ اپنی قیمت لگانے کے لیے لاگت سے شروع کریں۔",
      ],
      next: [["Work out your sale price", "اپنی قیمتِ فروخت نکالیں"], "/tools/profit-calculator"],
    },
    {
      title: ["Use the Excel file in your software", "ایکسل فائل کو سافٹ ویئر میں لائیں"],
      steps: [
        ["Save the list in Excel. The columns are already the ones Tarazu reads.", "لسٹ ایکسل میں لیں۔ خانے وہی ہیں جو ترازو پڑھتا ہے۔"],
        ["Delete the rows you do not sell, and add your brands.", "جو نہیں بیچتے وہ لائنیں مٹا دیں، اور اپنے برانڈ لکھ دیں۔"],
        ["Write your sale price in each row. If you know them, add the stock, the cost and the barcode.", "ہر لائن میں اپنی قیمتِ فروخت لکھیں۔ معلوم ہو تو اسٹاک، لاگت اور بارکوڈ بھی۔"],
        ["In Tarazu open Items, press “Bring from Excel” and choose the file. Rows without a price are left out.", "ترازو میں اشیاء کھولیں، “ایکسل سے لائیں” دبائیں اور فائل چنیں۔ جن لائنوں میں قیمت نہیں وہ چھوڑ دی جاتی ہیں۔"],
      ],
      next: [["Tarazu for kiryana stores", "کریانہ اسٹور کے لیے ترازو"], "/kiryana-store-software"],
    },
  ],
  questions: [
    [
      ["How much money do I need to open a karyana store?", "کریانہ اسٹور کھولنے کے لیے کتنے پیسے چاہئیں؟"],
      [
        "It depends on the city and the size, so work out your own figure: the advance and first rent, shelves, counter and fridge, the first stock, and three months of rent, electricity and home expenses kept aside. Many shops close because the last part was forgotten.",
        "یہ شہر اور دکان کے سائز پر ہے، اس لیے اپنا حساب لگائیں: ایڈوانس اور پہلا کرایہ، شیلف، کاؤنٹر اور فریج، پہلا مال، اور تین مہینے کا کرایہ، بجلی اور گھر کا خرچ الگ رکھا ہوا۔ کئی دکانیں اسی لیے بند ہوتی ہیں کہ آخری حصہ بھول گئے۔",
      ],
    ],
    [
      ["Kiryana, karyana or kirana?", "کریانہ، کریانا یا کرانہ؟"],
      ["It is the same word written in different ways: a shop for daily grocery. In Urdu it is کریانہ.", "ایک ہی لفظ ہے، لکھنے کے طریقے الگ ہیں: روز کے سودے کی دکان۔ درست املا کریانہ ہے۔"],
    ],
    [
      ["May I use this list for my own shop or print it?", "کیا میں یہ لسٹ اپنی دکان کے لیے لے یا پرنٹ کر سکتا ہوں؟"],
      ["Yes, freely. Change it as you like.", "جی ہاں، بالکل مفت۔ جیسے چاہیں بدل لیں۔"],
    ],
  ],
};
