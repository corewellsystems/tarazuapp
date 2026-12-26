import type { Topic } from "..";

export const dukanKaHisab: Topic<string> = {
  kind: "guide",
  path: "/guides/shop-accounts",
  name: "Dukan ka hisab kitab",
  short: "Roz kya likhein, aur mahine ka munafa kaise nikalein.",
  title: "Dukan ka hisab kitab kaise rakhein: roz aur mahana, misaal",
  description: "Dukan ka hisab kaise likhein, aasan qadmon mein: roz ki paanch raqmein, poore ek din ki misaal, aur mahine ka asal munafa. Register par bhi aur mobile par bhi.",
  headline: "Dukan ka hisab kitab kaise rakhein",
  answer:
    "Roz paanch raqmein likhein: subah ka naqad, farokht, udhaar diya aur liya, kharche, aur raat ka naqad. Mahine mein ek baar farokht mein se bike hue maal ki laagat aur sab kharche nikaal dein. Jo bache woh aap ka munafa hai. Din ke das minute lagte hain.",
  parts: [
    {
      title: "Ek din ka poora hisab",
      text: "Yeh ek chote general store ka ek din hai. Aakhri khane mein woh hai jis se galle ka naqad badalta hai. Easypaisa aur udhaar bhi farokht hai, lekin woh galle mein nahi aata.",
      table: [
        ["Kya hua", "Rupay", "Galle mein"],
        ["Subah ka naqad", "5,000", "5,000"],
        ["Naqad farokht", "38,400", "+ 38,400"],
        ["Easypaisa par farokht", "6,200", "0"],
        ["Udhaar par farokht", "4,500", "0"],
        ["Purana udhaar naqad wasool", "2,000", "+ 2,000"],
        ["Chai, thailiyan, rickshaw", "1,150", "− 1,150"],
        ["Supplier ko diye", "15,000", "− 15,000"],
        ["Raat ko hona chahiye", "29,250", "29,250"],
      ],
      next: ["Note ginne ka free tool", "/tools/cash-counter"],
    },
    {
      title: "Is din se kya pata chala",
      points: [
        "Aap ne 49,100 rupay ka maal becha: naqad, Easypaisa aur udhaar mila kar. Asal farokht yeh hai, galle wale 38,400 nahi.",
        "Purane udhaar ke 2,000 rupay aaj ki farokht nahi. Woh us din ki farokht thi jab maal diya tha.",
        "Galle mein 29,250 ki jagah 28,900 hon to 350 rupay kam hain. Usi raat dhoondein. Do din baad kisi ko yaad nahi rehta.",
      ],
    },
    {
      title: "Mahine ka asal munafa kaise nikalein",
      text: "Galle ka naqad munafa nahi, kyunke is mein se dobara maal bhi khareedna hai. Pehle nikalein ke jo maal bika woh aap ko kitne ka para tha: shuru ka stock, jama mahine ki khareedari, tafreeq aakhir ka stock.",
      table: [
        ["Mahina", "Rupay", "Kaise"],
        ["Kul farokht", "1,200,000", "Sab din mila kar"],
        ["Bike hue maal ki laagat", "1,020,000", "400,000 + 1,050,000 − 430,000"],
        ["Maal par munafa", "180,000", "1,200,000 − 1,020,000"],
        ["Kharche", "95,000", "Kiraya 30,000, bijli 18,000, mulazim 35,000, deegar 12,000"],
        ["Aap ka munafa", "85,000", "180,000 − 95,000"],
      ],
      next: ["Ek cheez ka munafa nikalein", "/tools/profit-calculator"],
    },
    {
      title: "Teen register kaafi hain",
      rows: [
        ["Roznamcha", "Har din ka ek safha, oopar wali table ke saath."],
        ["Udhaar khata", "Har shakhs ka ek safha: tareekh, kya liya, kitna diya, kitna baqi."],
        ["Khareedari", "Har supplier ka bill: tareekh, raqam, kitna diya, kitna dena hai. Kaghaz ke bill ek file mein rakhein."],
      ],
    },
    {
      title: "Ghaltiyan jo munafa chupa deti hain",
      limits: [
        "Ghar ke paise galle se likhe baghair nikalna. Apni mahana raqam tay karein, aur sirf wohi lein.",
        "Ghar mein istemal hua maal bhool jana. Use laagat par likhein.",
        "Udhaar raat ko yaad se likhna. Usi waqt likhein jab gahak samne ho.",
        "Bari khareedari ko kharcha samajhna. Woh paisa gaya nahi, shelf par khara hai.",
        "Aakhir ka stock andaze se likhna. Kam az kam bees mehngi cheezein zaroor ginein.",
      ],
    },
    {
      title: "Jab register kaafi na rahe",
      text: "Agar din mein tees se zyada bill bante hain, ya counter par koi aur baithta hai, to likhna khud masla ban jata hai. Tab yeh kaam software bill se karta hai. Tarazu mein farokht, udhaar, stock aur laagat ek hi baar likhi jati hai, aur din ka munafa pehli screen par hota hai.",
      next: ["POS software kya karta hai", "/pos-software-pakistan"],
    },
  ],
  questions: [
    ["Roznamcha kya hota hai?", "Dukan ki roz ki kitaab. Us din jo aaya aur jo gaya, sab usi tarteeb se likha jata hai jaise hua."],
    [
      "Dukan ka hisab rakhne wala app kaun sa lein?",
      "Pehle dekhein ke aap ko kya chahiye. Sirf udhaar likhna hai to koi bhi free khata app theek hai. Bill, stock aur munafa bhi chahiye to POS software lein, aur paise dene se pehle apni das cheezon ke saath chala kar dekhein.",
    ],
    [
      "Kya software ke baghair ek din ka munafa maloom ho sakta hai?",
      "Sirf andaze se. Agar aap ke maal par qeemat ka taqreeban 15% bachta hai to 49,100 ki farokht par kharchon se pehle taqreeban 7,400 rupay bache.",
    ],
    ["Kya accountant rakhna zaroori hai?", "Roz ke kaam ke liye nahi. Income tax aur sales tax ke liye saal mein ek baar tax mushir se poochein, aur yehi register saath le jayein."],
  ],
};
