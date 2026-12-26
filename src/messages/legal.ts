/**
 * Terms and privacy, in both languages. Written to match what the system really
 * does. A lawyer should read them before launch.
 */
type Section = { title: string; text: string };
type Document = { title: string; /** For search engines. */ description: string; updated: string; sections: Section[] };
type Both = { en: Document; ur: Document };

export const legalUpdated = "2026-12-26";

export const terms: Both = {
  en: {
    title: "Terms of use",
    description: "The rules for using Tarazu, in plain words: the free trial, plans and payment, what happens when a plan ends, and who your data belongs to.",
    updated: "Last changed",
    sections: [
      { title: "Who we are", text: "Tarazu is a product of Corewell Systems. These terms are between you, the owner of a shop account, and Corewell Systems." },
      { title: "Your account", text: "Give correct details when you sign up. Keep your password private. You are responsible for what people do with the logins you give them." },
      { title: "Free trial", text: "A new shop can use every feature and the mobile app free for 14 days. One trial is given to each shop. No card is needed." },
      { title: "Plans and payment", text: "You pay for a plan by bank transfer, from any bank app, Easypaisa or JazzCash, for a month or a year in advance. The mobile app is an extra on top of a plan, with its own price. What you paid for starts after we check the payment. Prices are shown on our website. We will tell you before a price changes, and the new price starts with your next payment." },
      { title: "When a plan ends", text: "You can still open, print and export your data, but you cannot add new entries until you renew. We do not delete your data because a plan ended." },
      { title: "Your data is yours", text: "The items, bills, customers and other records you enter belong to you. You can export them at any time. We use them only to run the service for you." },
      { title: "Fair use", text: "Do not use Tarazu for anything against the law, do not try to open another shop’s data, and do not try to break or overload the service. We may stop an account that does." },
      { title: "Your records and taxes", text: "Tarazu works out totals from what you enter. Check important figures yourself. You are responsible for your tax returns and for following the law." },
      { title: "The service", text: "We work to keep Tarazu running, but we cannot promise it will never stop. Our responsibility to you is limited to the amount you paid us in the last 12 months, as far as the law allows." },
      { title: "Law", text: "The laws of Pakistan apply to these terms." },
    ],
  },
  ur: {
    title: "استعمال کی شرائط",
    description: "ترازو استعمال کرنے کے اصول، آسان الفاظ میں: مفت ٹرائل، پلان اور ادائیگی، پلان ختم ہونے پر کیا ہوتا ہے، اور آپ کا ڈیٹا کس کا ہے۔",
    updated: "آخری تبدیلی",
    sections: [
      { title: "ہم کون ہیں", text: "ترازو Corewell Systems کا پروڈکٹ ہے۔ یہ شرائط آپ، یعنی دکان کے اکاؤنٹ کے مالک، اور Corewell Systems کے درمیان ہیں۔" },
      { title: "آپ کا اکاؤنٹ", text: "سائن اپ کرتے وقت درست معلومات دیں۔ اپنا پاس ورڈ کسی کو نہ بتائیں۔ جن لوگوں کو آپ لاگ ان دیتے ہیں، ان کے کام کی ذمہ داری آپ کی ہے۔" },
      { title: "مفت ٹرائل", text: "نئی دکان 14 دن تک ہر چیز اور موبائل ایپ مفت استعمال کر سکتی ہے۔ ہر دکان کو ایک ٹرائل ملتا ہے۔ کارڈ کی ضرورت نہیں۔" },
      { title: "پلان اور ادائیگی", text: "پلان کی ادائیگی بینک ٹرانسفر سے، چاہے بینک ایپ ہو، ایزی پیسہ یا جاز کیش، ایک مہینے یا ایک سال کی پیشگی ہوتی ہے۔ موبائل ایپ پلان کے ساتھ الگ قیمت پر ملتی ہے۔ ادائیگی دیکھنے کے بعد پلان یا ایپ شروع ہوتی ہے۔ قیمتیں ہماری ویب سائٹ پر ہیں۔ قیمت بدلنے سے پہلے ہم آپ کو بتائیں گے، اور نئی قیمت اگلی ادائیگی سے لاگو ہوگی۔" },
      { title: "پلان ختم ہونے پر", text: "آپ اپنا ڈیٹا دیکھ، پرنٹ اور نکال سکتے ہیں، لیکن پلان جاری کرنے تک نئی انٹری نہیں کر سکتے۔ پلان ختم ہونے کی وجہ سے ہم آپ کا ڈیٹا حذف نہیں کرتے۔" },
      { title: "آپ کا ڈیٹا آپ کا ہے", text: "جو اشیاء، بل، گاہک اور ریکارڈ آپ لکھتے ہیں وہ آپ کے ہیں۔ آپ انہیں کبھی بھی نکال سکتے ہیں۔ ہم انہیں صرف آپ کو سروس دینے کے لیے استعمال کرتے ہیں۔" },
      { title: "درست استعمال", text: "ترازو کو کسی غیر قانونی کام کے لیے استعمال نہ کریں، دوسری دکان کا ڈیٹا کھولنے کی کوشش نہ کریں، اور سروس کو خراب کرنے کی کوشش نہ کریں۔ ایسا کرنے والا اکاؤنٹ ہم روک سکتے ہیں۔" },
      { title: "آپ کا حساب اور ٹیکس", text: "ترازو آپ کی لکھی ہوئی معلومات سے حساب لگاتا ہے۔ اہم رقمیں خود بھی دیکھ لیں۔ ٹیکس ریٹرن اور قانون کی پابندی آپ کی ذمہ داری ہے۔" },
      { title: "سروس", text: "ہم کوشش کرتے ہیں کہ ترازو ہر وقت چلتا رہے، لیکن یہ وعدہ نہیں کر سکتے کہ یہ کبھی نہیں رکے گا۔ قانون کے مطابق ہماری ذمہ داری اس رقم تک محدود ہے جو آپ نے پچھلے 12 مہینوں میں ہمیں دی۔" },
      { title: "قانون", text: "ان شرائط پر پاکستان کا قانون لاگو ہوتا ہے۔" },
    ],
  },
};

export const privacy: Both = {
  en: {
    title: "Privacy policy",
    description: "What Tarazu keeps about you and your shop, why, who can see it, and how to take it out or have it deleted.",
    updated: "Last changed",
    sections: [
      { title: "What we keep", text: "Your name, email and password (scrambled, so we cannot read it). Your shop’s name, mobile number, city and address. What you enter in the system, such as items, bills, customers and payments. The device and internet address you sign in from, for your safety." },
      { title: "Why", text: "To run the system for you, to keep your account safe, to check plan payments, and to help you when you ask." },
      { title: "Who can see it", text: "You, and the people you give a login to. Our admin panel shows your shop’s name, contact, plan and plan payments. It cannot open your sales, stock or khata." },
      { title: "We do not sell data", text: "We never sell your data or your customers’ data, and we do not use what is in your shop for advertising." },
      { title: "Companies that help us", text: "Our database and file storage are run by Neon, on servers in Singapore. The site runs on Vercel, and Resend delivers our emails. Cloudflare checks that a sign-up is made by a person. New passwords are checked against a list of stolen passwords without sending the password itself." },
      { title: "WhatsApp", text: "When you send a bill or reminder on WhatsApp, WhatsApp opens on your device with the message ready. We do not send it ourselves." },
      { title: "Cookies", text: "The system itself uses only the cookies it needs: to keep you signed in, and to remember your language, branch and counter." },
      { title: "Counting visits", text: "On our public pages, such as the front page, the prices and the guides, and on the “your shop is ready” page, Google Analytics, Meta (Facebook and Instagram) and TikTok may count visits, so that we know which pages and adverts work. They use their own cookies, and learn your device, your internet address, the page you opened and what you tapped, such as WhatsApp or “Start free trial”, and that a new shop was opened. We do not send them your name, email, mobile number or shop name. They are not on the pages where you type a password, on our free tools and other public pages where you write something, inside your shop, or in a shop’s online store. If your browser sends the “Global Privacy Control” signal, they stay off." },
      { title: "On your device", text: "The sale screen keeps your item list and unsent bills on your device so that it works without internet. Our free tools keep some of what you write, such as your shop’s name, only in your own browser. It is not sent to us. Signing out on a shared device is your responsibility." },
      { title: "The mobile app", text: "The app keeps your item list and unsent bills on your phone, locked so that other apps cannot read them. It uses the camera only to scan barcodes and take item pictures, Bluetooth only for your receipt printer, and notices only to tell you about new online orders. It counts no visits and shows no adverts." },
      { title: "Your choices", text: "You can see, change and export your data at any time. To delete your shop and every login in it, the owner opens My account in the settings and chooses “Delete shop and account”. The shop closes at once. For 30 days the owner can open it again. After that we delete everything for ever." },
      { title: "Your customers", text: "You decide which customers’ names and numbers to save. Keep only what your shop needs." },
    ],
  },
  ur: {
    title: "پرائیویسی پالیسی",
    description: "ترازو آپ اور آپ کی دکان کے بارے میں کیا رکھتا ہے، کیوں، کون دیکھ سکتا ہے، اور اسے کیسے نکالا یا حذف کروایا جا سکتا ہے۔",
    updated: "آخری تبدیلی",
    sections: [
      { title: "ہم کیا رکھتے ہیں", text: "آپ کا نام، ای میل اور پاس ورڈ (ایسی شکل میں جسے ہم بھی نہیں پڑھ سکتے)۔ دکان کا نام، موبائل نمبر، شہر اور پتہ۔ جو کچھ آپ سسٹم میں لکھتے ہیں، جیسے اشیاء، بل، گاہک اور ادائیگیاں۔ آپ کی حفاظت کے لیے وہ ڈیوائس اور انٹرنیٹ پتہ جہاں سے آپ لاگ ان کرتے ہیں۔" },
      { title: "کیوں", text: "تاکہ سسٹم چلے، آپ کا اکاؤنٹ محفوظ رہے، پلان کی ادائیگی دیکھی جا سکے، اور آپ کے کہنے پر مدد ہو سکے۔" },
      { title: "کون دیکھ سکتا ہے", text: "آپ، اور وہ لوگ جنہیں آپ لاگ ان دیں۔ ہمارے ایڈمن میں دکان کا نام، رابطہ، پلان اور پلان کی ادائیگیاں نظر آتی ہیں۔ وہاں سے آپ کی فروخت، اسٹاک یا کھاتہ نہیں کھل سکتا۔" },
      { title: "ہم ڈیٹا نہیں بیچتے", text: "ہم آپ کا یا آپ کے گاہکوں کا ڈیٹا کبھی نہیں بیچتے، اور نہ آپ کی دکان کا ڈیٹا اشتہاروں کے لیے استعمال کرتے ہیں۔" },
      { title: "ہماری مدد کرنے والی کمپنیاں", text: "ہمارا ڈیٹابیس اور فائلیں Neon کے پاس سنگاپور کے سرور پر ہیں۔ سائٹ Vercel پر چلتی ہے اور ای میل Resend پہنچاتا ہے۔ Cloudflare یہ دیکھتا ہے کہ سائن اپ کوئی انسان کر رہا ہے۔ نئے پاس ورڈ کو چوری شدہ پاس ورڈز کی فہرست سے ملایا جاتا ہے، لیکن پاس ورڈ خود کہیں نہیں بھیجا جاتا۔" },
      { title: "واٹس ایپ", text: "جب آپ واٹس ایپ پر بل یا یاد دہانی بھیجتے ہیں تو آپ کی ڈیوائس پر واٹس ایپ تیار پیغام کے ساتھ کھلتا ہے۔ ہم خود کوئی پیغام نہیں بھیجتے۔" },
      { title: "کوکیز", text: "سسٹم خود صرف ضروری کوکیز استعمال کرتا ہے: آپ کو لاگ ان رکھنے اور آپ کی زبان، برانچ اور کاؤنٹر یاد رکھنے کے لیے۔" },
      { title: "وزٹ کی گنتی", text: "ہمارے عوامی صفحوں پر، جیسے پہلا صفحہ، قیمتیں اور گائیڈز، اور ”آپ کی دکان تیار ہے“ والے صفحے پر Google Analytics، Meta (فیس بک اور انسٹاگرام) اور TikTok وزٹ گن سکتے ہیں، تاکہ ہمیں پتہ چلے کہ کون سا صفحہ اور کون سا اشتہار کام کر رہا ہے۔ یہ اپنی کوکیز استعمال کرتے ہیں، اور انہیں آپ کی ڈیوائس، انٹرنیٹ پتہ، کھولا گیا صفحہ، آپ نے کیا دبایا، جیسے واٹس ایپ یا مفت ٹرائل، اور نئی دکان کھلنے کا پتہ چلتا ہے۔ ہم انہیں آپ کا نام، ای میل، موبائل نمبر یا دکان کا نام نہیں بھیجتے۔ یہ ان صفحوں پر نہیں ہوتے جہاں آپ پاس ورڈ لکھتے ہیں، نہ ہمارے مفت ٹولز اور ان دوسرے عوامی صفحوں پر جہاں آپ کچھ لکھتے ہیں، نہ آپ کی دکان کے اندر، اور نہ کسی دکان کے آن لائن اسٹور پر۔ اگر آپ کا براؤزر ”Global Privacy Control“ کا اشارہ بھیجے تو یہ بند رہتے ہیں۔" },
      { title: "آپ کی ڈیوائس پر", text: "فروخت والی اسکرین آپ کی اشیاء کی لسٹ اور نہ بھیجے گئے بل ڈیوائس پر رکھتی ہے تاکہ انٹرنیٹ کے بغیر بھی چلے۔ ہمارے مفت ٹولز آپ کی لکھی ہوئی کچھ چیزیں، جیسے دکان کا نام، صرف آپ کے اپنے براؤزر میں رکھتے ہیں۔ وہ ہمارے پاس نہیں آتیں۔ مشترکہ ڈیوائس پر لاگ آؤٹ کرنا آپ کی ذمہ داری ہے۔" },
      { title: "موبائل ایپ", text: "ایپ آپ کی اشیاء کی لسٹ اور نہ بھیجے گئے بل فون پر تالے میں رکھتی ہے، دوسری ایپس انہیں نہیں پڑھ سکتیں۔ کیمرہ صرف بارکوڈ اور اشیاء کی تصویر کے لیے، بلوٹوتھ صرف رسید کے پرنٹر کے لیے، اور اطلاع صرف نئے آن لائن آرڈر کے لیے ہے۔ ایپ میں نہ وزٹ گنے جاتے ہیں اور نہ اشتہار ہیں۔" },
      { title: "آپ کے اختیار", text: "آپ کبھی بھی اپنا ڈیٹا دیکھ، بدل اور نکال سکتے ہیں۔ دکان اور اس کے تمام لاگ ان حذف کرنے کے لیے مالک سیٹنگ میں ”میرا اکاؤنٹ“ کھول کر ”دکان اور اکاؤنٹ حذف کریں“ چنے۔ دکان فوراً بند ہو جاتی ہے۔ 30 دن تک مالک اسے دوبارہ کھول سکتا ہے۔ اس کے بعد ہم سب کچھ ہمیشہ کے لیے حذف کر دیتے ہیں۔" },
      { title: "آپ کے گاہک", text: "کن گاہکوں کے نام اور نمبر رکھنے ہیں، یہ آپ طے کرتے ہیں۔ صرف وہی رکھیں جو دکان کے لیے ضروری ہو۔" },
    ],
  },
};
