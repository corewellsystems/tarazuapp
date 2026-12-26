import type { Topic } from "..";

export const udhaarWapas: Topic<string> = {
  kind: "guide",
  path: "/guides/udhaar-reminder-messages",
  name: "Udhaar wapas kaise lein",
  short: "Das naram paigham, aur paise mangne ka tareeqa.",
  title: "Udhaar wapas kaise lein: 10 message, Roman Urdu aur Urdu mein",
  description: "Udhaar wapas mangne ke das naram message, Roman Urdu, Urdu aur English mein. Naam aur raqam ek baar likhein, phir copy karein ya WhatsApp par bhejein. Muft.",
  headline: "Udhaar wapas kaise lein",
  answer:
    "Jaldi mangein, narmi se mangein, aur hamesha sahi raqam likhein. Pehla message tareekh se do din pehle bhejein, do mahine baad nahi. Yahan naam aur raqam ek baar likhein, neeche ka har message copy karne ya WhatsApp par bhejne ke liye tayyar hai.",
  tool: "reminders",
  parts: [
    {
      title: "Aise mangein ke paise aa jayein",
      steps: [
        "Sab ke liye mahine ka ek din rakhein, tankhwah ke foran baad, jaise 5 tareekh. Log aadi ho jate hain.",
        "Raqam likhein aur bill dikhane ki peshkash karein. Sahi hindsa taalna mushkil hai, “kuch paise” taalna aasan.",
        "Sirf paise nahi, din poochein: “Kis din bhijwa dein ge?” Phir usi din yaad dilayein.",
        "Raqam zyada ho to thori thori lein. Har hafte 500 rupay ek waade se behtar hain.",
        "Teen message ke baad call karein ya akele mein milein. Baat bill ki karein, shakhs ki nahi.",
      ],
    },
    {
      title: "Yeh kabhi na karein",
      limits: [
        "Kisi ka naam ya tasveer deewar, status ya mohalle ke group mein na lagayein. Is se ek ghar ki be-izzati hoti hai, aur aap par case bhi ban sakta hai.",
        "Message bachay ko ya us ke daftar na bhejein.",
        "Aisa sood ya jurmana na lagayein jis par kabhi baat nahi hui.",
        "Raat ko ya din mein kai baar message na bhejein.",
      ],
    },
    {
      title: "Agli baar udhaar dene se pehle",
      points: [
        "Har khate mein mobile number likhein. Number nahi to udhaar nahi.",
        "Udhaar ki had aur adaigi ka din tay karein. Dono munh se kahein.",
        "Har baar bill dein, jis par yeh udhaar bhi ho aur ab tak ka kul bhi.",
        "Had par ruk jayein. 2,000 par mana karna 20,000 par mana karne se aasan hai.",
      ],
      next: ["“Udhaar band hai” ka poster print karein", "/tools/udhaar-poster"],
    },
    {
      title: "Message khata khud likhe",
      text: "Tarazu ko har shakhs ki baqi raqam maloom hai, aur yeh bhi ke kaun der kar raha hai. Ek button dabayein to WhatsApp naam aur raqam ke saath khul jata hai. Aap padhein aur bhej dein.",
      next: ["Tarazu ka udhaar khata", "/udhaar-khata-app"],
    },
  ],
  questions: [
    [
      "Dost ya rishtedar se udhaar kaise mangein?",
      "Baat dukan ki karein, un ki nahi: “Is mahine ke khate band ho rahe hain, aap ke 3,000 rupay hain.” Yehi jumla sab ke liye hai, is liye kisi ko bura nahi lagta.",
    ],
    ["Koi kahe ke paise de chuka hoon to?", "Behes na karein. Bill ba bill khata dikhayein, aur din ya raseed poochein. Is ka message oopar mojood hai."],
    ["Kya WhatsApp ka message saboot hai?", "Is se madad milti hai, khaas taur par jab samne wala jawab mein raqam maan le. Dastakhat wala bill zyada mazboot hai. Bari raqam ke liye wakeel se poochein."],
    ["Jo naam yahan likhoon, kya woh aap ke paas aate hain?", "Nahi. Woh isi safhe par rehte hain aur use band karte hi khatam ho jate hain."],
  ],
};
