import type { Topic } from ".";
import { ltr } from "../left-to-right";

export const calculatorTool: Topic = {
  kind: "tool",
  path: "/tools/tarazu-calculator",
  name: ["Tarazu calculator", "ترازو کیلکولیٹر"],
  short: ["How much for Rs 50, what a pao costs, and a rate list to print.", "50 روپے میں کتنا، پاؤ کتنے کا، اور پرنٹ کے لیے ریٹ لسٹ۔"],
  title: ["Tarazu calculator: rate and weight, online and free", "ترازو کیلکولیٹر: ریٹ اور وزن کا حساب، آن لائن اور مفت"],
  description: [
    "Write the price of a kilo and see how many grams Rs 50 buys, or what a pao costs. For litres too. Free, in Urdu and English, with nothing to download.",
    "ایک کلو کی قیمت لکھیں اور دیکھیں کہ 50 روپے میں کتنے گرام آتے ہیں، یا ایک پاؤ کتنے کا ہے۔ لیٹر کے لیے بھی۔ مفت، اردو میں، کچھ ڈاؤن لوڈ کیے بغیر۔",
  ],
  headline: ["Tarazu calculator: rate and weight", "ترازو کیلکولیٹر: ریٹ اور وزن کا حساب"],
  answer: [
    "Write the price of one kilo. Then write the rupees to get the weight, or the weight to get the rupees. At Rs 320 a kilo, Rs 50 buys 156 grams and one pao costs Rs 80.",
    "ایک کلو کی قیمت لکھیں۔ پھر روپے لکھیں تو وزن نکل آئے گا، اور وزن لکھیں تو روپے۔ 320 روپے کلو کے حساب سے 50 روپے میں 156 گرام آتے ہیں، اور ایک پاؤ 80 روپے کا ہے۔",
  ],
  tool: "calculator",
  parts: [
    {
      title: ["How it is worked out", "یہ حساب کیسے ہوتا ہے"],
      rows: [
        [["Rupees to grams", "روپے سے گرام"], ["Divide the rupees by the price of a kilo, then multiply by 1,000. 50 ÷ 320 × 1,000 = 156 grams.", `روپے کو ایک کلو کی قیمت پر تقسیم کریں، پھر 1,000 سے ضرب دیں۔ ${ltr("50 ÷ 320 × 1,000 = 156")} گرام۔`]],
        [["Grams to rupees", "گرام سے روپے"], ["Divide the grams by 1,000, then multiply by the price of a kilo. 750 ÷ 1,000 × 320 = Rs 240.", `گرام کو 1,000 پر تقسیم کریں، پھر ایک کلو کی قیمت سے ضرب دیں۔ ${ltr("750 ÷ 1,000 × 320 = 240")} روپے۔`]],
        [["One pao, in your head", "ایک پاؤ، زبانی"], ["Take a quarter of the price. Half of Rs 320 is 160, and half of that is Rs 80.", "قیمت کا چوتھا حصہ۔ 320 کا آدھا 160، اور اس کا آدھا 80 روپے۔"]],
      ],
    },
    {
      title: ["Pao, maund and tola in grams", "پاؤ، من اور تولہ گرام میں"],
      table: [
        [["Weight", "وزن"], ["Today", "آج کا وزن"], ["Used for", "کہاں استعمال ہوتا ہے"]],
        [["1 pao", "1 پاؤ"], ["250 grams", "250 گرام"], ["Daal, sugar, vegetables. Four pao make a kilo.", "دال، چینی، سبزی۔ چار پاؤ کا ایک کلو۔"]],
        [["1 maund (man)", "1 من"], ["40 kilos", "40 کلو"], ["Wheat and rice in the mandi. The old maund was 37.32 kilos.", "منڈی میں گندم اور چاول۔ پرانا من 37.32 کلو کا تھا۔"]],
        [["1 tola", "1 تولہ"], ["11.66 grams", "11.66 گرام"], ["Gold, and costly spices such as saffron.", "سونا، اور زعفران جیسی مہنگی چیزیں۔"]],
        [["1 chatank", "1 چھٹانک"], ["58 grams", "58 گرام"], ["An old weight of five tola. Rare today.", "پانچ تولے کا پرانا وزن۔ آج کل کم استعمال ہوتا ہے۔"]],
        [["1 ser", "1 سیر"], ["933 grams", "933 گرام"], ["The old weight before the kilo, and a little less than it.", "کلو سے پہلے کا پرانا وزن، کلو سے کچھ کم۔"]],
      ],
    },
    {
      title: ["Can a phone weigh things?", "کیا فون سے چیز تولی جا سکتی ہے؟"],
      text: [
        "No. An Android phone has no part that can feel weight, so an app that shows grams for something laid on the screen is only guessing. Weigh on a real scale. This page does the other half: it turns the weight into rupees.",
        "نہیں۔ اینڈرائیڈ فون میں وزن محسوس کرنے والا کوئی پرزہ نہیں ہوتا۔ جو ایپ اسکرین پر رکھی چیز کے گرام دکھائے، وہ صرف اندازہ لگا رہی ہے۔ چیز اصل ترازو پر تولیں۔ یہ صفحہ باقی آدھا کام کرتا ہے: وزن کو روپوں میں بدلتا ہے۔",
      ],
    },
    {
      title: ["Weigh right, every time", "ہر بار پورا تول"],
      points: [
        ["Stand the scale on something flat and hard. On a soft or sloping place it shows less or more.", "ترازو ہموار اور سخت جگہ پر رکھیں۔ نرم یا ڈھلوان جگہ پر وزن کم یا زیادہ آتا ہے۔"],
        ["Put the empty pot or bag on first and press Tare, so that the customer pays only for the goods.", "پہلے خالی برتن یا لفافہ رکھ کر Tare دبائیں، تاکہ گاہک صرف مال کے پیسے دے۔"],
        ["Check it once a week with a proper one-kilo weight.", "ہفتے میں ایک بار ایک کلو کے اصلی باٹ سے چیک کریں۔"],
        ["Keep the printed rate list where the customer can read it. There is less to argue about.", "پرنٹ کی ہوئی ریٹ لسٹ وہاں لگائیں جہاں گاہک پڑھ سکے۔ بحث کم ہوتی ہے۔"],
      ],
    },
    {
      title: ["When the bill should do this by itself", "جب یہ کام بل خود کرے"],
      text: [
        "In Tarazu, our shop software, you choose the item and type the weight. The amount goes on the bill, the grams come out of stock, and you see the profit on them.",
        "ہمارے دکان کے سافٹ ویئر ترازو میں آپ چیز چنتے ہیں اور وزن لکھتے ہیں۔ رقم بل پر آ جاتی ہے، اتنے گرام اسٹاک سے نکل جاتے ہیں، اور ان پر منافع بھی نظر آتا ہے۔",
      ],
      next: [["Tarazu for kiryana stores", "کریانہ اسٹور کے لیے ترازو"], "/kiryana-store-software"],
    },
  ],
  questions: [
    [
      ["How many grams is Rs 100 at Rs 450 a kilo?", "450 روپے کلو ہو تو 100 روپے میں کتنے گرام؟"],
      ["222 grams. Divide 100 by 450 and multiply by 1,000.", "222 گرام۔ 100 کو 450 پر تقسیم کریں اور 1,000 سے ضرب دیں۔"],
    ],
    [
      ["What does one kilo cost if I know the price of a maund?", "من کا ریٹ معلوم ہو تو ایک کلو کتنے کا؟"],
      ["Divide it by 40. Wheat at Rs 4,000 a maund is Rs 100 a kilo.", "اسے 40 پر تقسیم کریں۔ گندم 4,000 روپے من ہو تو 100 روپے کلو۔"],
    ],
    [
      ["Does it work for milk and oil?", "کیا یہ دودھ اور تیل کے لیے بھی ہے؟"],
      ["Yes. Choose litre and millilitre, and write the price of one litre.", "جی ہاں۔ لیٹر اور ملی لیٹر چنیں، اور ایک لیٹر کی قیمت لکھیں۔"],
    ],
    [
      ["Is this the Tarazu app?", "کیا یہی ترازو ایپ ہے؟"],
      [
        "This calculator is one free tool. Tarazu itself is shop software for bills, stock and khata. It opens at tarazuapp.com, and there is an Android app too.",
        "یہ کیلکولیٹر صرف ایک مفت ٹول ہے۔ ترازو خود دکان کا سافٹ ویئر ہے، بل، اسٹاک اور کھاتے کے لیے۔ یہ tarazuapp.com پر کھلتا ہے، اور اس کی اینڈرائیڈ ایپ بھی ہے۔",
      ],
    ],
  ],
};
