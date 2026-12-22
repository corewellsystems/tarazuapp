import type { Texts } from ".";

/** How we keep a shop safe. Write only what the system really does. */
export const trust = {
  title: ["Your shop’s hisaab is safe here", "آپ کی دکان کا حساب یہاں محفوظ ہے"],
  text: ["This is how Tarazu protects it, every day.", "ترازو ہر روز اس کی حفاظت ایسے کرتا ہے۔"],
  encrypted: ["Encrypted connection", "انکرپٹڈ کنکشن"],
  encryptedText: ["What travels between your device and Tarazu is locked, so nobody on the way can read it.", "آپ کی ڈیوائس اور ترازو کے درمیان ہر چیز بند تالے میں جاتی ہے، راستے میں کوئی نہیں پڑھ سکتا۔"],
  apart: ["Only you see your shop", "آپ کی دکان صرف آپ دیکھتے ہیں"],
  apartText: ["The database itself keeps every shop apart. Even our admin panel cannot open your sales, stock or khata.", "ڈیٹابیس خود ہر دکان کو الگ رکھتا ہے۔ ہمارا ایڈمن پینل بھی آپ کی فروخت، اسٹاک یا کھاتہ نہیں کھول سکتا۔"],
  history: ["No bill quietly disappears", "کوئی بل چپکے سے غائب نہیں ہوتا"],
  historyText: ["A cancelled or corrected bill stays on record, with who did it and when.", "منسوخ یا درست کیا ہوا بل ریکارڈ میں رہتا ہے، کس نے کیا اور کب کیا۔"],
  login: ["A strong lock on your login", "لاگ ان پر مضبوط تالا"],
  loginText: ["Your email is confirmed with a code, stolen passwords are refused, and you can add two-step sign in.", "ای میل کوڈ سے تصدیق ہوتی ہے، چوری شدہ پاس ورڈ قبول نہیں ہوتے، اور دو مرحلوں والا لاگ ان بھی لگا سکتے ہیں۔"],
  yours: ["Your data stays yours", "آپ کا ڈیٹا آپ ہی کا ہے"],
  yoursText: ["Take it out in Excel whenever you want. We never sell it, and we do not delete it when a plan ends.", "جب چاہیں ایکسل میں نکال لیں۔ ہم اسے کبھی نہیں بیچتے، اور پلان ختم ہونے پر حذف نہیں کرتے۔"],
  people: ["Real people to talk to", "بات کرنے کے لیے اصل لوگ"],
  peopleText: ["Tarazu is made by Corewell Systems. Message or call us on WhatsApp when you need help.", "ترازو Corewell Systems نے بنایا ہے۔ مدد چاہیے تو واٹس ایپ پر میسج یا کال کریں۔"],
  neverAsk: ["We never ask for your password or code, not by email, phone or WhatsApp.", "ہم آپ کا پاس ورڈ یا کوڈ کبھی نہیں مانگتے، نہ ای میل پر، نہ فون پر، نہ واٹس ایپ پر۔"],
} satisfies Texts;
