import type { Topic } from ".";

export const pricing: Topic = {
  kind: "company",
  path: "/pricing",
  name: ["Prices", "قیمت"],
  short: ["Every plan side by side, and how you pay.", "تمام پلان ساتھ ساتھ، اور ادائیگی کا طریقہ۔"],
  title: ["Tarazu price: shop software from {basic} a month", "ترازو کی قیمت: دکان کا سافٹ ویئر {basic} ماہانہ سے"],
  description: [
    "Tarazu costs {basic}, {mid} or {pro} a month, with two months free on a yearly payment. See what each plan has, side by side. {days} days free, no card needed.",
    "ترازو کے تین پلان ہیں: بیسک {basic}، مڈ {mid} اور پرو {pro} ماہانہ۔ سال کی ادائیگی پر دو مہینے مفت۔ ہر پلان میں کیا ہے، ساتھ ساتھ دیکھیں۔ {days} دن مفت، کارڈ کی ضرورت نہیں۔",
  ],
  headline: ["What Tarazu costs", "ترازو کتنے کا ہے"],
  answer: [
    "Tarazu costs {basic}, {mid} or {pro} a month. The price depends on how many people and branches your shop has. Paying for a year gives you two months free. The first {days} days are free with everything open, and no card is needed.",
    "ترازو کے تین پلان ہیں: بیسک {basic}، مڈ {mid} اور پرو {pro} ماہانہ۔ قیمت اس پر ہے کہ آپ کی دکان میں کتنے لوگ اور کتنی برانچیں ہیں۔ سال کی ادائیگی پر دو مہینے مفت۔ پہلے {days} دن سب کچھ کھلا اور مفت، کارڈ کی ضرورت نہیں۔",
  ],
  picture: "today",
  parts: [
    { title: ["All plans side by side", "تمام پلان ساتھ ساتھ"], withPlans: true },
    {
      title: ["Which plan fits you", "آپ کے لیے کون سا پلان"],
      rows: [
        [["You run the shop alone", "دکان آپ اکیلے چلاتے ہیں"], ["Basic, {basic} a month", "بیسک، {basic} ماہانہ"]],
        [["A helper also makes bills, or you have a second branch", "مددگار بھی بل بناتا ہے، یا دوسری برانچ ہے"], ["Mid, {mid} a month", "مڈ، {mid} ماہانہ"]],
        [["You have staff on salary, want an online store, or have up to {proBranches} branches", "تنخواہ دار عملہ ہے، آن لائن اسٹور چاہیے، یا {proBranches} تک برانچیں ہیں"], ["Pro, {pro} a month", "پرو، {pro} ماہانہ"]],
      ],
    },
    {
      title: ["How you pay", "ادائیگی کیسے ہوتی ہے"],
      steps: [
        ["Choose a plan inside your shop’s settings.", "اپنی دکان کی سیٹنگ میں پلان چنیں۔"],
        ["Send the amount to our bank account from any bank app, Easypaisa or JazzCash.", "کسی بھی بینک ایپ، ایزی پیسہ یا جاز کیش سے ہمارے بینک اکاؤنٹ میں رقم بھیجیں۔"],
        ["Upload the screenshot. We check it, turn the plan on, and email you.", "اسکرین شاٹ لگائیں۔ ہم دیکھ کر پلان چالو کرتے ہیں اور آپ کو ای میل کرتے ہیں۔"],
      ],
    },
    {
      title: ["What is not in the price", "قیمت میں کیا شامل نہیں"],
      limits: [
        ["A phone, computer, printer or barcode scanner. Use your own.", "فون، کمپیوٹر، پرنٹر یا بارکوڈ اسکینر۔ اپنا استعمال کریں۔"],
        ["The Android app. It is {app} a month for the whole shop. The browser version is in every plan.", "اینڈرائیڈ ایپ۔ یہ پوری دکان کے لیے {app} ماہانہ ہے۔ براؤزر والا ترازو ہر پلان میں ہے۔"],
      ],
    },
  ],
  questions: [
    [
      ["Is there a set-up fee?", "کیا شروع کرنے کی کوئی فیس ہے؟"],
      ["No. You open the shop yourself on this website, and you pay only for the plan.", "نہیں۔ دکان آپ خود اسی ویب سائٹ پر کھولتے ہیں، اور صرف پلان کی قیمت دیتے ہیں۔"],
    ],
    [
      ["Do I pay for each device?", "کیا ہر ڈیوائس کے الگ پیسے ہیں؟"],
      [
        "No. A plan has a number of logins, not devices. You can open the same shop on your phone and your computer.",
        "نہیں۔ پلان میں لاگ ان کی تعداد ہے، ڈیوائس کی نہیں۔ ایک ہی دکان آپ فون اور کمپیوٹر دونوں پر کھول سکتے ہیں۔",
      ],
    ],
    [
      ["What happens when the free {days} days end?", "{days} مفت دن ختم ہونے پر کیا ہوگا؟"],
      [
        "Choose a plan to go on making bills. If you do not, nothing is deleted and nothing is charged. You can still see, print and export everything.",
        "بل بناتے رہنے کے لیے پلان چنیں۔ نہ چنیں تو نہ کچھ حذف ہوتا ہے اور نہ کوئی رقم کٹتی ہے۔ آپ سب کچھ دیکھ، پرنٹ اور نکال سکتے ہیں۔",
      ],
    ],
    [
      ["Can I change my plan later?", "کیا بعد میں پلان بدل سکتا ہوں؟"],
      [
        "Yes, up or down. Your data stays the same. On a smaller plan, the extra logins and branches stop until you go up again.",
        "جی ہاں، بڑا بھی اور چھوٹا بھی۔ ڈیٹا وہی رہتا ہے۔ چھوٹے پلان میں فالتو لاگ ان اور برانچیں رک جاتی ہیں، جب تک پلان دوبارہ نہ بڑھائیں۔",
      ],
    ],
    [
      ["Can the price go up?", "کیا قیمت بڑھ سکتی ہے؟"],
      [
        "If it does, we tell you before, and the new price starts only with your next payment.",
        "اگر بڑھی تو ہم پہلے بتائیں گے، اور نئی قیمت صرف اگلی ادائیگی سے شروع ہوگی۔",
      ],
    ],
  ],
};
