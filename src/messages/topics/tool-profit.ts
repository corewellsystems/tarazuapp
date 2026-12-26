import type { Topic } from ".";
import { ltr } from "../left-to-right";

export const profitTool: Topic = {
  kind: "tool",
  path: "/tools/profit-calculator",
  name: ["Profit calculator", "منافع نکالیں"],
  short: ["What one piece costs you, and what you earn on it.", "ایک چیز آپ کو کتنے کی پڑی، اور اس پر کتنا بچا۔"],
  title: ["Profit calculator: cost, margin and sale price | Tarazu", "منافع کیلکولیٹر: لاگت، منافع فیصد اور قیمتِ فروخت | ترازو"],
  description: [
    "Write what you paid for a carton, how many pieces came and the freight. See the cost of one piece, the profit and the percent, or add 10, 15 or 20% and get the price.",
    "لکھیں کہ کارٹن کتنے کا آیا، کتنے عدد تھے اور کرایہ کتنا لگا۔ ایک عدد کی لاگت، منافع اور فیصد دیکھیں، یا 10، 15 یا 20% منافع رکھ کر قیمت نکالیں۔",
  ],
  headline: ["Profit calculator for your shop", "دکان کے لیے منافع کا کیلکولیٹر"],
  answer: [
    "Write what you paid, how many pieces came, and the freight. You see what one piece really costs you, and the profit at your price. To find a price, press the percent you want to earn on top of the cost.",
    "لکھیں کہ مال کتنے کا آیا، کتنے عدد تھے، اور کرایہ کتنا لگا۔ ایک عدد کی اصل لاگت اور آپ کی قیمت پر منافع سامنے آ جائے گا۔ قیمت نکالنی ہو تو وہ فیصد دبائیں جو لاگت پر کمانا چاہتے ہیں۔",
  ],
  tool: "profit",
  parts: [
    {
      title: ["A carton, step by step", "ایک کارٹن کی مثال"],
      steps: [
        ["A carton of 24 comes for Rs 2,400, and the rickshaw takes Rs 120. In all you spent Rs 2,520.", "24 عدد کا کارٹن 2,400 روپے میں آیا، اور رکشے نے 120 روپے لیے۔ کل خرچ 2,520 روپے۔"],
        ["Divide by 24. One piece costs you Rs 105, not Rs 100.", "24 پر تقسیم کریں۔ ایک عدد آپ کو 105 روپے کا پڑا، 100 کا نہیں۔"],
        ["You sell it for Rs 130, so you earn Rs 25 on each, and Rs 600 on the carton.", "آپ 130 روپے میں بیچتے ہیں، تو ہر عدد پر 25 روپے بچتے ہیں، اور پورے کارٹن پر 600 روپے۔"],
        ["That is 23.8% of the cost, and 19.2% of the price.", "یہ لاگت کا 23.8% ہے، اور قیمت کا 19.2%۔"],
      ],
    },
    {
      title: ["Markup and margin are not the same", "مارک اپ اور مارجن ایک چیز نہیں"],
      text: [
        "Markup is profit as a part of the cost. Margin is the same profit as a part of the price. A supplier who says “20% margin” may mean either one, so ask.",
        "مارک اپ میں منافع لاگت کے حساب سے گنا جاتا ہے، اور مارجن میں وہی منافع قیمت کے حساب سے۔ سپلائر کہے کہ “20% مارجن ہے” تو پوچھ لیں کہ کس حساب سے۔",
      ],
      table: [
        [["Cost", "لاگت"], ["Sale price", "قیمتِ فروخت"], ["Markup", "مارک اپ"], ["Margin", "مارجن"]],
        [["Rs 100", "100 روپے"], ["Rs 110", "110 روپے"], ["10%", "10%"], ["9.1%", "9.1%"]],
        [["Rs 100", "100 روپے"], ["Rs 115", "115 روپے"], ["15%", "15%"], ["13.0%", "13.0%"]],
        [["Rs 100", "100 روپے"], ["Rs 120", "120 روپے"], ["20%", "20%"], ["16.7%", "16.7%"]],
        [["Rs 100", "100 روپے"], ["Rs 125", "125 روپے"], ["25%", "25%"], ["20.0%", "20.0%"]],
        [["Rs 100", "100 روپے"], ["Rs 150", "150 روپے"], ["50%", "50%"], ["33.3%", "33.3%"]],
      ],
    },
    {
      title: ["What shopkeepers forget to count", "دکاندار کیا گننا بھول جاتے ہیں"],
      points: [
        ["Freight and loading. Add them to the cost, as this tool does.", "کرایہ اور لوڈنگ۔ انہیں لاگت میں جمع کریں، جیسے یہ ٹول کرتا ہے۔"],
        ["Free pieces from the company. Buy 10 and get 1 free: divide what you paid by 11.", "کمپنی کے مفت عدد۔ 10 پر 1 مفت ملے تو ادا کی ہوئی رقم 11 پر تقسیم کریں۔"],
        ["Broken and expired goods. If 1 of 24 is lost, divide by 23.", "ٹوٹا ہوا اور ایکسپائر مال۔ 24 میں سے 1 ضائع ہو تو 23 پر تقسیم کریں۔"],
        ["Discounts. Rs 5 off a Rs 25 profit is a fifth of your earning.", "رعایت۔ 25 روپے کے منافع میں سے 5 روپے چھوڑنا اپنی کمائی کا پانچواں حصہ چھوڑنا ہے۔"],
        ["Rent, electricity and wages. They do not belong to one item. Take them out of the whole month’s profit.", "دکان کا کرایہ، بجلی اور تنخواہ۔ یہ کسی ایک چیز کی لاگت نہیں۔ انہیں پورے مہینے کے منافع سے نکالیں۔"],
      ],
      next: [["The month’s real profit, with an example", "مہینے کا اصل منافع، مثال کے ساتھ"], "/guides/shop-accounts"],
    },
    {
      title: ["The profit on every item, without a calculator", "ہر چیز کا منافع، کیلکولیٹر کے بغیر"],
      text: [
        "Tarazu shares the freight over the items of a purchase, and counts the cost of the oldest pieces first. So each bill knows its own profit, and the owner sees it. A cashier does not.",
        "ترازو کرایہ خریداری کی چیزوں پر خود بانٹ دیتا ہے، اور پہلے آئے ہوئے مال کی لاگت پہلے گنتا ہے۔ اس لیے ہر بل کا اپنا منافع معلوم ہوتا ہے، اور یہ صرف مالک کو نظر آتا ہے، کیشیئر کو نہیں۔",
      ],
      next: [["Stock and cost in Tarazu", "ترازو میں اسٹاک اور لاگت"], "/inventory-software-pakistan"],
    },
  ],
  questions: [
    [
      ["How do I work out profit percent?", "منافع کا فیصد کیسے نکالتے ہیں؟"],
      [
        "Take the cost from the price, divide by the cost, and multiply by 100. Bought at 80 and sold at 100: 20 ÷ 80 × 100 = 25%.",
        `قیمت میں سے لاگت نکالیں، لاگت پر تقسیم کریں، اور 100 سے ضرب دیں۔ 80 کی چیز 100 میں بیچی: ${ltr("20 ÷ 80 × 100 = 25%")}۔`,
      ],
    ],
    [
      ["If I add 25% and then give 20% off, what is left?", "25% منافع رکھ کر 20% رعایت دوں تو کیا بچے گا؟"],
      [
        "Nothing. An item that cost Rs 100 is priced at Rs 125, and 20% off brings it back to Rs 100.",
        "کچھ نہیں۔ 100 روپے کی چیز کی قیمت 125 رکھی، اور 20% رعایت سے وہ واپس 100 روپے پر آ گئی۔",
      ],
    ],
    [
      ["How much profit should a shop keep?", "دکان کو کتنا منافع رکھنا چاہیے؟"],
      [
        "There is no single figure. Goods with a printed price leave what the company gives. Loose goods, clothes and plastic leave more, and also sit longer. Watch the profit of the whole month, not of one item.",
        "کوئی ایک ہندسہ نہیں۔ چھپی قیمت والے مال پر وہی بچتا ہے جو کمپنی دے۔ کھلے مال، کپڑے اور پلاسٹک پر زیادہ بچتا ہے، لیکن وہ دیر سے بکتا ہے۔ ایک چیز نہیں، پورے مہینے کا منافع دیکھیں۔",
      ],
    ],
  ],
};
