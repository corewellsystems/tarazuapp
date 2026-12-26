/** The two pages that list all free tools and all guides. */
export const hubs = {
  tool: {
    path: "/tools",
    name: ["Free tools", "مفت ٹولز"],
    title: ["Free tools for shopkeepers in Pakistan, no login | Tarazu", "پاکستان کے دکانداروں کے لیے مفت ٹولز، بغیر لاگ ان | ترازو"],
    description: [
      "Make a bill, count your cash, work out rate and weight, profit or gaz to metre, and print barcode labels or an udhaar poster. Free, in Urdu and English, on any phone.",
      "بل بنائیں، نقد گنیں، ریٹ اور وزن، منافع یا گز سے میٹر نکالیں، اور بارکوڈ لیبل یا ادھار کا پوسٹر پرنٹ کریں۔ مفت، اردو اور انگریزی میں، کسی بھی فون پر۔",
    ],
    headline: ["Free tools for your shop", "آپ کی دکان کے لیے مفت ٹولز"],
    answer: [
      "Each one opens on your phone or computer and works at once. No login, no download, and what you write stays on your device.",
      "ہر ٹول فون یا کمپیوٹر پر کھلتا ہے اور فوراً کام کرتا ہے۔ نہ لاگ ان، نہ ڈاؤن لوڈ، اور جو آپ لکھتے ہیں وہ آپ کی ڈیوائس ہی میں رہتا ہے۔",
    ],
  },
  guide: {
    path: "/guides",
    name: ["Guides", "رہنمائی"],
    title: ["Guides for shopkeepers in Pakistan: accounts, udhaar, stock", "پاکستان کے دکانداروں کے لیے رہنمائی: حساب، ادھار، سامان | ترازو"],
    description: [
      "Plain guides for a small shop: how to keep daily accounts, how to ask for udhaar, what a karyana store stocks, and which scanner and printer to buy.",
      "چھوٹی دکان کے لیے آسان رہنمائی: روز کا حساب کیسے رکھیں، ادھار کیسے مانگیں، کریانہ اسٹور میں کیا رکھیں، اور کون سا اسکینر اور پرنٹر لیں۔",
    ],
    headline: ["Guides for shopkeepers", "دکانداروں کے لیے رہنمائی"],
    answer: [
      "Short answers to what shopkeepers ask, with examples in rupees. They are useful with a paper register too.",
      "دکانداروں کے سوالوں کے مختصر جواب، روپوں کی مثالوں کے ساتھ۔ کاغذی رجسٹر رکھنے والوں کے بھی کام کے ہیں۔",
    ],
  },
} as const;
