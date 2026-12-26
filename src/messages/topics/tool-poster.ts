import type { Topic } from ".";

export const posterTool: Topic = {
  kind: "tool",
  path: "/tools/udhaar-poster",
  name: ["Udhaar poster", "ادھار کا پوسٹر"],
  short: ["“Udhaar band hai” and other notices for the wall.", "“ادھار بند ہے” اور دیوار کے لیے دوسرے نوٹس۔"],
  title: ["Udhaar band hai: free Urdu poster to print | Tarazu", "ادھار بند ہے: دکان کے لیے مفت اردو پوسٹر | ترازو"],
  description: [
    "Print a large Urdu notice for your counter: “Udhaar band hai”, “Aaj naqad, kal udhaar” and more, or your own words, with your shop’s name. A4, free, no login.",
    "اپنے کاؤنٹر کے لیے بڑا اردو نوٹس پرنٹ کریں: “ادھار بند ہے”، “آج نقد، کل ادھار” اور مزید، یا اپنے الفاظ، دکان کے نام کے ساتھ۔ اے 4 سائز، مفت، بغیر لاگ ان۔",
  ],
  headline: ["Udhaar posters for your shop, in Urdu", "دکان کے لیے ادھار کے پوسٹر، اردو میں"],
  answer: [
    "Choose the words or write your own, add your shop’s name, and print it on an A4 page. “Udhaar band hai” means “no credit”, and “Aaj naqad, kal udhaar” means “cash today, credit tomorrow”.",
    "الفاظ چنیں یا اپنے لکھیں، دکان کا نام شامل کریں، اور اے 4 کاغذ پر پرنٹ کر لیں۔ پرنٹ کی جگہ PDF بھی بنا سکتے ہیں، تاکہ قریب کی کسی دکان سے رنگین یا بڑا نکلوا لیں۔",
  ],
  tool: "poster",
  parts: [
    {
      title: ["Say no, and keep the customer", "منع بھی کریں، گاہک بھی رہے"],
      points: [
        ["Let the poster say it. “It is the shop’s rule for everyone” hurts nobody.", "بات پوسٹر کو کرنے دیں۔ “یہ دکان کا سب کے لیے اصول ہے” سن کر کسی کو برا نہیں لگتا۔"],
        ["Start on a date. “Only cash from the 1st” gives old customers time to clear their khata.", "تاریخ سے شروع کریں۔ “پہلی تاریخ سے صرف نقد” سے پرانے گاہکوں کو کھاتہ صاف کرنے کا وقت مل جاتا ہے۔"],
        ["Offer another way. Put your Easypaisa or JazzCash number beside it, for the person who has no cash today.", "دوسرا راستہ دیں۔ ساتھ اپنا ایزی پیسہ یا جاز کیش نمبر لکھیں، اس کے لیے جس کے پاس آج نقد نہیں۔"],
        ["Do not make an exception in front of others. One is enough to make the poster useless.", "دوسروں کے سامنے کسی کو رعایت نہ دیں۔ ایک بار کافی ہے کہ پوسٹر بے کار ہو جائے۔"],
      ],
    },
    {
      title: ["If you do give udhaar, write the rule instead", "اگر ادھار دیتے ہیں تو اصول لکھ کر لگائیں"],
      text: [
        "In many mohallas a shop cannot live without udhaar. Then a clear rule works better than a joke. Copy one of these into the box above and print it.",
        "کئی محلوں میں ادھار کے بغیر دکان نہیں چلتی۔ وہاں مذاق کی جگہ صاف اصول زیادہ کام کرتا ہے۔ ان میں سے کوئی لائن اوپر والے خانے میں لکھ کر پرنٹ کر لیں۔",
      ],
      rows: [
        [["A limit", "حد"], ["Udhaar only up to Rs 2,000.", "ادھار صرف 2,000 روپے تک۔"]],
        [["A day", "دن"], ["Please clear your khata by the 5th of every month.", "ہر مہینے کی 5 تاریخ تک کھاتہ صاف کریں۔"]],
        [["A record", "لکھت"], ["Take a bill with every udhaar.", "ہر ادھار کا بل ضرور لیں۔"]],
      ],
    },
    {
      title: ["What to do about the udhaar already given", "جو ادھار دے چکے، اس کا کیا کریں"],
      text: [
        "A poster stops new udhaar. For the old one, send a polite message with the exact amount. We have written some that you can copy.",
        "پوسٹر نیا ادھار روکتا ہے۔ پرانے کے لیے صحیح رقم کے ساتھ ایک نرم پیغام بھیجیں۔ ہم نے کچھ پیغام لکھ دیے ہیں، انہیں کاپی کر لیں۔",
      ],
      next: [["Udhaar reminder messages", "ادھار کی یاد دہانی کے پیغام"], "/guides/udhaar-reminder-messages"],
    },
  ],
  questions: [
    [
      ["Can I write my own words, or English?", "کیا اپنے الفاظ یا انگریزی لکھ سکتا ہوں؟"],
      ["Yes. Write anything up to 120 letters. The size of the words changes to fit the page.", "جی ہاں۔ 120 حروف تک کچھ بھی لکھیں۔ الفاظ کا سائز صفحے کے حساب سے خود بدل جاتا ہے۔"],
    ],
    [
      ["I have no printer. What can I do?", "میرے پاس پرنٹر نہیں۔ کیا کروں؟"],
      ["Press print, choose “Save as PDF”, and send the file to a photocopy shop on WhatsApp. They can print it larger too.", "پرنٹ دبائیں، “Save as PDF” چنیں، اور فائل واٹس ایپ پر فوٹو کاپی والے کو بھیج دیں۔ وہ بڑا سائز بھی نکال دے گا۔"],
    ],
  ],
};
