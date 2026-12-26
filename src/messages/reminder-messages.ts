/** One message in the three ways people write on WhatsApp in Pakistan. */
type InThree = { en: string; ur: string; roman: string };

/** Messages that ask for udhaar, from the softest to the last. The words in [brackets] are filled in on the page. */
export const reminderMessages: readonly { when: InThree; text: InThree }[] = [
  {
    when: { en: "Two days before the date", ur: "تاریخ سے دو دن پہلے", roman: "Tareekh se do din pehle" },
    text: {
      en: "Assalam o Alaikum [name]. A small reminder: Rs [amount] in your khata is due on [date]. Please send it when it suits you. Thank you. [shop]",
      ur: "السلام علیکم [name]۔ یاد دہانی کے لیے: آپ کے کھاتے کے [amount] روپے کی تاریخ [date] ہے۔ سہولت سے بھجوا دیں۔ شکریہ۔ [shop]",
      roman: "Assalam o Alaikum [name]. Yaad dehani ke liye: aap ke khate ke [amount] rupay ki tareekh [date] hai. Sahoolat se bhijwa dein. Shukriya. [shop]",
    },
  },
  {
    when: { en: "On the day", ur: "اسی دن", roman: "Usi din" },
    text: {
      en: "Assalam o Alaikum [name]. Today is the day for the Rs [amount] in your khata. You can pay at the shop, or on Easypaisa or JazzCash. Thank you. [shop]",
      ur: "السلام علیکم [name]۔ آپ کے کھاتے کے [amount] روپے کی تاریخ آج ہے۔ دکان پر دے دیں، یا ایزی پیسہ یا جاز کیش کر دیں۔ شکریہ۔ [shop]",
      roman: "Assalam o Alaikum [name]. Aap ke khate ke [amount] rupay ki tareekh aaj hai. Dukan par de dein, ya Easypaisa ya JazzCash kar dein. Shukriya. [shop]",
    },
  },
  {
    when: { en: "A few days late", ur: "چند دن اوپر ہو جائیں", roman: "Chand din oopar ho jayein" },
    text: {
      en: "Assalam o Alaikum [name], I hope all is well. The Rs [amount] was due on [date]. It may have slipped your mind. Which day will you send it? [shop]",
      ur: "السلام علیکم [name]، امید ہے سب خیریت ہے۔ [amount] روپے کی تاریخ [date] تھی۔ شاید ذہن سے نکل گیا ہو۔ کس دن بھجوا دیں گے؟ [shop]",
      roman: "Assalam o Alaikum [name], umeed hai sab khairiyat hai. [amount] rupay ki tareekh [date] thi. Shayad zehen se nikal gaya ho. Kis din bhijwa dein ge? [shop]",
    },
  },
  {
    when: { en: "When paying it all at once is hard", ur: "جب ایک ساتھ دینا مشکل ہو", roman: "Jab ek saath dena mushkil ho" },
    text: {
      en: "Assalam o Alaikum [name]. If Rs [amount] at once is hard, give half this week and the rest next month. Just tell me, so that I write it in the khata. [shop]",
      ur: "السلام علیکم [name]۔ [amount] روپے ایک ساتھ دینا مشکل ہو تو آدھے اس ہفتے دے دیں اور باقی اگلے مہینے۔ بس بتا دیں تاکہ کھاتے میں لکھ لیا جائے۔ [shop]",
      roman: "Assalam o Alaikum [name]. [amount] rupay ek saath dena mushkil ho to aadhe is hafte de dein aur baqi agle mahine. Bas bata dein taake khate mein likh liya jaye. [shop]",
    },
  },
  {
    when: { en: "When it has been months", ur: "جب مہینے گزر جائیں", roman: "Jab mahine guzar jayein" },
    text: {
      en: "Assalam o Alaikum [name]. Rs [amount] is open in your khata since [date]. I have to pay my suppliers too. Please clear it this week. Every bill is here, so come and see the khata whenever you like. [shop]",
      ur: "السلام علیکم [name]۔ آپ کے کھاتے میں [amount] روپے [date] سے باقی ہیں۔ دکان کو بھی سپلائر کے پیسے دینے ہوتے ہیں۔ براہِ کرم اس ہفتے حساب صاف کر دیں۔ ہر بل یہاں موجود ہے، جب چاہیں کھاتہ دیکھ لیں۔ [shop]",
      roman: "Assalam o Alaikum [name]. Aap ke khate mein [amount] rupay [date] se baqi hain. Dukan ko bhi supplier ke paise dene hote hain. Meharbani kar ke is hafte hisab saaf kar dein. Har bill yahan mojood hai, jab chahein khata dekh lein. [shop]",
    },
  },
  {
    when: { en: "The last message, still polite", ur: "آخری پیغام، پھر بھی نرم", roman: "Aakhri paigham, phir bhi naram" },
    text: {
      en: "Assalam o Alaikum [name]. This is my third message about Rs [amount]. Until the old account is clear, the shop cannot give new udhaar. Please pay by [date], or call so that we find a way together. [shop]",
      ur: "السلام علیکم [name]۔ [amount] روپے کے لیے یہ تیسرا پیغام ہے۔ جب تک پرانا حساب صاف نہیں ہوتا، دکان نیا ادھار نہیں دے سکے گی۔ براہِ کرم [date] تک ادائیگی کر دیں، یا کال کر لیں تاکہ مل کر کوئی حل نکالیں۔ [shop]",
      roman: "Assalam o Alaikum [name]. [amount] rupay ke liye yeh teesra paigham hai. Jab tak purana hisab saaf nahi hota, dukan naya udhaar nahi de sakay gi. Meharbani kar ke [date] tak adaigi kar dein, ya call kar lein taake mil kar koi hal nikalein. [shop]",
    },
  },
  {
    when: { en: "Before Eid", ur: "عید سے پہلے", roman: "Eid se pehle" },
    text: {
      en: "Assalam o Alaikum [name]. The shop is closing all khatas before Eid. Yours has Rs [amount]. It would be kind to send it by [date]. Eid Mubarak in advance. [shop]",
      ur: "السلام علیکم [name]۔ عید سے پہلے سب کھاتے برابر کیے جا رہے ہیں۔ آپ کے [amount] روپے باقی ہیں۔ [date] تک بھجوا دیں تو مہربانی ہوگی۔ پیشگی عید مبارک۔ [shop]",
      roman: "Assalam o Alaikum [name]. Eid se pehle sab khate barabar kiye ja rahe hain. Aap ke [amount] rupay baqi hain. [date] tak bhijwa dein to meharbani hogi. Peshgi Eid Mubarak. [shop]",
    },
  },
  {
    when: { en: "To another shop or business", ur: "کسی دکان یا کاروبار کو", roman: "Kisi dukan ya karobar ko" },
    text: {
      en: "Dear [name], Rs [amount] is still open against our bill of [date]. Please pay this week and send the receipt. The statement of your account is attached. Regards, [shop]",
      ur: "محترم [name]، ہمارے [date] کے بل کے [amount] روپے ابھی باقی ہیں۔ براہِ کرم اس ہفتے ادائیگی فرما دیں اور رسید بھیج دیں۔ آپ کے کھاتے کی کاپی ساتھ ہے۔ شکریہ، [shop]",
      roman: "Mohtaram [name], hamare [date] ke bill ke [amount] rupay abhi baqi hain. Meharbani kar ke is hafte adaigi kar dein aur raseed bhej dein. Aap ke khate ki copy saath hai. Shukriya, [shop]",
    },
  },
  {
    when: { en: "When they say “I have paid already”", ur: "جب وہ کہیں “پیسے دے چکے ہیں”", roman: "Jab woh kahein “paise de chuke hain”" },
    text: {
      en: "Thank you [name]. My khata still shows Rs [amount]. If you paid after [date], please send the receipt or tell me the day, and I will correct it at once. [shop]",
      ur: "شکریہ [name]۔ کھاتے میں ابھی [amount] روپے باقی نظر آ رہے ہیں۔ اگر [date] کے بعد ادائیگی کی ہے تو رسید بھیج دیں یا دن بتا دیں، حساب فوراً درست کر دیا جائے گا۔ [shop]",
      roman: "Shukriya [name]. Khate mein abhi [amount] rupay baqi nazar aa rahe hain. Agar [date] ke baad adaigi ki hai to raseed bhej dein ya din bata dein, hisab foran durust kar diya jaye ga. [shop]",
    },
  },
  {
    when: { en: "When the money comes", ur: "جب پیسے مل جائیں", roman: "Jab paise mil jayein" },
    text: {
      en: "Thank you [name]. Rs [amount] received today and written in your khata. [shop]",
      ur: "شکریہ [name]۔ [amount] روپے آج مل گئے اور آپ کے کھاتے میں لکھ دیے گئے۔ [shop]",
      roman: "Shukriya [name]. [amount] rupay aaj mil gaye aur aap ke khate mein likh diye gaye. [shop]",
    },
  },
];
