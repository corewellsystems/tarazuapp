import { priceWords } from "@/lib/price-words";
import type { Topic } from "..";

const { basic, mid, pro, app, days, midUsers } = priceWords;

export const dukanSoftware: Topic<string> = {
  kind: "product",
  path: "/",
  name: "Dukan ka software",
  short: "Bill, stock, udhaar khata aur asal munafa, Urdu mein.",
  title: "Dukan ka software: bill banane wala app, stock aur khata",
  description: `Dukan ke liye software jo bill banaye, stock ginay, udhaar likhe aur asal munafa dikhaye. Mobile aur computer par, Urdu mein. ${days} din muft, phir ${basic} mahana se.`,
  headline: "Dukan ka software: bill, stock aur udhaar ek jagah",
  answer: `Tarazu Pakistan ki dukanon ka software hai. Aap bill banate hain, aur stock khud kam ho jata hai, udhaar khate mein likh jata hai, aur raat ko asal munafa samne hota hai. Mobile par bhi chalta hai aur computer par bhi, poora Urdu mein. ${days} din muft, phir ${basic} mahana se.`,
  picture: "today",
  parts: [
    {
      title: "Bill banane wala app, jo sirf bill nahi banata",
      points: [
        "Barcode scan karein ya cheez par dabayein. Total, riayat aur bakaya khud nikalta hai.",
        "Naqad, Easypaisa, JazzCash, card, bank ya udhaar. Ek hi bill par do tareeqe bhi.",
        "Raseed thermal ya A4 printer se nikalein, ya WhatsApp par bhejein. Urdu ya English mein.",
        "Internet band ho jaye tab bhi bill bante rehte hain, aur baad mein khud chale jate hain.",
        "Wapsi, riayat aur ruka hua bill, sab ek hi screen par.",
      ],
    },
    {
      title: "Dukan ka hisab, jo khud barabar rahe",
      rows: [
        ["Stock", "Har bill par kam, har khareedari par zyada. Cheez khatam hone se pehle bata deta hai."],
        ["Udhaar khata", "Udhaar ka bill khud khate mein jata hai. Ek button se WhatsApp par yaad dehani."],
        ["Munafa", "Maal ki laagat aur kharche nikaal kar. Yeh sirf malik ko nazar aata hai, cashier ko nahi."],
        ["Galla", "Subah kholein, raat ko ginein. Kam ho to foran pata chalta hai."],
        ["Khula maal", "Daal, cheeni aur chawal kilo ke hisab se, carton aur adad bhi."],
      ],
      next: ["Free tools: bill, cash, rate aur wazan", "/tools"],
    },
    {
      title: "Kaise shuru karein",
      steps: [
        `Isi website par apni dukan kholein. ${days} din muft hain aur card nahi mangta.`,
        "Pehle sirf woh 50 cheezein daalein jo sab se zyada bikti hain. Ya poori list Excel se le aayein.",
        "Register se har udhaar wale gahak ka purana hisab likh dein.",
        "Kal ka pehla bill Tarazu mein banayein. Phans jayein to WhatsApp par poochein.",
      ],
    },
    {
      title: "Kitne ka hai",
      rows: [
        ["Basic", `${basic} mahana. Ek shakhs, ek dukan.`],
        ["Mid", `${mid} mahana. ${midUsers} log aur 2 branches.`],
        ["Pro", `${pro} mahana. Bara karobar, tankhwah, aur apna online store.`],
        ["Android app", `${app} mahana, kisi bhi plan ke saath. Browser wala Tarazu har plan mein shamil hai.`],
      ],
      next: ["Sab plan saath saath dekhein", "/pricing"],
    },
    {
      title: "Abhi kya nahi karta",
      limits: [
        "Bill FBR ko nahi bhejta.",
        "Expiry date, batch number aur IMEI number nahi rakhta.",
        "Restaurant ki tables aur kitchen screen nahi hai.",
        "iPhone ki app nahi hai. iPhone par browser mein chalta hai.",
      ],
    },
  ],
  questions: [
    ["Dukan ka software free hai?", `${days} din sab kuch khula aur muft hai. Us ke baad ${basic} mahana se. Hamare chote tools, jaise bill banana aur cash ginna, hamesha muft hain.`],
    ["Kya sirf mobile par chal jayega?", `Ji haan. Phone ke browser mein poora system khulta hai, aur camera barcode padh leta hai. Android ke liye app bhi hai, ${app} mahana.`],
    ["Mujhe computer nahi aata. Chala lunga?", "Agar WhatsApp chala lete hain to yeh bhi chala lenge. Button bare hain, Urdu mein hain, aur ek screen par ek kaam hai."],
    ["Mera data mehfooz hai?", "Har dukan ka data alag rakha jata hai. Phone gum ho jaye to doosre phone se login karein, sab mojood hoga. Jab chahein Excel mein nikaal lein."],
    ["Tarazu kis ne banaya hai?", "Corewell Systems ne. WhatsApp par baat bhi inhi se hoti hai."],
  ],
};
