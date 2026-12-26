import type { Topic } from ".";
import { ltr } from "../left-to-right";

export const gazTool: Topic = {
  kind: "tool",
  path: "/tools/gaz-to-meter",
  name: ["Gaz to metre", "گز سے میٹر"],
  short: ["Cloth in gaz, metres, feet and inches, and the rate of each.", "کپڑا گز، میٹر، فٹ اور انچ میں، اور ہر ایک کا ریٹ۔"],
  title: ["Gaz to meter for cloth: 1, 3.5, 4 and 5 gaz | Tarazu", "گز سے میٹر: کپڑے کے 1، 3.5، 4 اور 5 گز | ترازو"],
  description: [
    "1 gaz is 0.9144 meter, 3 feet or 36 inches. Change gaz, metres, feet and inches of cloth, and turn a price for a metre into a price for a gaz. Free, in Urdu and English.",
    "1 گز 0.9144 میٹر، 3 فٹ یا 36 انچ کا ہوتا ہے۔ کپڑے کے گز، میٹر، فٹ اور انچ بدلیں، اور میٹر کا ریٹ گز میں نکالیں۔ مفت، اردو اور انگریزی میں۔",
  ],
  headline: ["Gaz to metre, for cloth", "کپڑے کے لیے گز سے میٹر"],
  answer: [
    "One gaz is 0.9144 metre, which is 3 feet or 36 inches. So 3.5 gaz is 3.2 metres, 4 gaz is 3.66 metres and 5 gaz is 4.57 metres. One metre is 1.09 gaz.",
    "ایک گز 0.9144 میٹر کا ہوتا ہے، یعنی 3 فٹ یا 36 انچ۔ اس لیے 3.5 گز 3.2 میٹر، 4 گز 3.66 میٹر اور 5 گز 4.57 میٹر بنتے ہیں۔ ایک میٹر 1.09 گز کا ہے۔",
  ],
  tool: "cloth",
  parts: [
    {
      title: ["By hand, without a calculator", "زبانی، کیلکولیٹر کے بغیر"],
      rows: [
        [["Gaz to metre", "گز سے میٹر"], ["Multiply by 0.9144. Quick way: take off a little less than a tenth, so 10 gaz is about 9 metres.", "0.9144 سے ضرب دیں۔ آسان طریقہ: دسویں حصے سے ذرا کم نکال دیں، تو 10 گز تقریباً 9 میٹر۔"]],
        [["Metre to gaz", "میٹر سے گز"], ["Multiply by 1.0936. So 4 metres is 4.37 gaz.", "1.0936 سے ضرب دیں۔ یوں 4 میٹر 4.37 گز بنتے ہیں۔"]],
        [["The rate", "ریٹ"], ["The price of a metre × 0.9144 is the price of a gaz. Rs 500 a metre is Rs 457.20 a gaz.", "میٹر کی قیمت کو 0.9144 سے ضرب دیں تو گز کی قیمت۔ 500 روپے میٹر، یعنی 457.20 روپے گز۔"]],
      ],
    },
    {
      title: ["Buying by the gaz, selling by the metre", "گز میں خریدیں، میٹر میں بیچیں"],
      text: [
        "A roll of 40 gaz is only 36.58 metres. If you price it as 40 metres, you lose more than 3 metres on every roll. Change the length first, then divide the cost: a roll for Rs 14,632 is Rs 400 a metre, not Rs 366.",
        "40 گز کا تھان صرف 36.58 میٹر کا ہوتا ہے۔ اسے 40 میٹر سمجھ کر ریٹ نکالیں تو ہر تھان پر 3 میٹر سے زیادہ کا نقصان ہے۔ پہلے لمبائی بدلیں، پھر لاگت تقسیم کریں: 14,632 روپے کا تھان 400 روپے میٹر پڑتا ہے، 366 روپے نہیں۔",
      ],
    },
    {
      title: ["Usual lengths in the market", "بازار میں عام لمبائی"],
      text: [
        "These are the lengths most often sold. The width of the cloth and the person’s size change them, so the tailor has the last word.",
        "یہ وہ لمبائیاں ہیں جو عام طور پر بکتی ہیں۔ کپڑے کے عرض اور پہننے والے کے ناپ سے فرق آتا ہے، اس لیے آخری بات درزی کی ہے۔",
      ],
      table: [
        [["Cloth", "کپڑا"], ["Metres", "میٹر"], ["Gaz", "گز"]],
        [["Men’s shalwar kameez, wide cloth", "مردانہ شلوار قمیض، بڑا عرض"], ["4 to 4.5", "4 سے 4.5 میٹر"], ["4.4 to 4.9", "4.4 سے 4.9 گز"]],
        [["Women’s shirt", "زنانہ قمیض"], ["3", "3 میٹر"], ["3.3", "3.3 گز"]],
        [["Women’s trouser", "زنانہ شلوار یا ٹراؤزر"], ["2.5", "2.5 میٹر"], ["2.7", "2.7 گز"]],
        [["Dupatta", "دوپٹہ"], ["2.5", "2.5 میٹر"], ["2.7", "2.7 گز"]],
      ],
    },
    {
      title: ["The gaz of land is different", "زمین کا گز الگ ہے"],
      text: [
        "For a plot, “gaz” means a square gaz: 9 square feet, or 0.836 square metre. A plot of 120 gaz is 1,080 square feet, or about 100 square metres. This page is for length only.",
        "پلاٹ کے لیے “گز” کا مطلب مربع گز ہے: 9 مربع فٹ، یعنی 0.836 مربع میٹر۔ 120 گز کا پلاٹ 1,080 مربع فٹ یا تقریباً 100 مربع میٹر کا ہوتا ہے۔ یہ صفحہ صرف لمبائی کے لیے ہے۔",
      ],
    },
    {
      title: ["For a cloth shop", "کپڑے کی دکان کے لیے"],
      text: [
        "Tarazu, our shop software, sells cloth by the metre or the foot, and tells you how much is left on each roll. Ready-made suits are counted by size and colour.",
        "ہمارا سافٹ ویئر ترازو کپڑا میٹر یا فٹ کے حساب سے بیچتا ہے، اور بتاتا ہے کہ کون سا کپڑا کتنا باقی ہے۔ سلے ہوئے سوٹ سائز اور رنگ کے حساب سے گنے جاتے ہیں۔",
      ],
      next: [["Tarazu for clothes shops", "کپڑے کی دکان کے لیے ترازو"], "/garments-shop-software"],
    },
  ],
  questions: [
    [
      ["How many feet and inches are in 1 gaz?", "1 گز میں کتنے فٹ اور انچ ہوتے ہیں؟"],
      ["3 feet, or 36 inches. A metre is longer: 39.37 inches.", "3 فٹ، یعنی 36 انچ۔ میٹر اس سے لمبا ہے: 39.37 انچ۔"],
    ],
    [
      ["Are gaz and yard the same?", "کیا گز اور یارڈ ایک ہی چیز ہے؟"],
      ["Yes. In shops today a gaz of cloth is one yard.", "جی ہاں۔ آج دکانوں میں کپڑے کا ایک گز ایک یارڈ ہی ہے۔"],
    ],
    [
      ["How much is 3.5 gaz in metres?", "3.5 گز کتنے میٹر ہوتے ہیں؟"],
      [`3.2 metres. 3.5 × 0.9144 = 3.2004.`, `3.2 میٹر۔ ${ltr("3.5 × 0.9144 = 3.2004")}۔`],
    ],
  ],
};
