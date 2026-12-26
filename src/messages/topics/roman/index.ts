import type { Topic } from "..";
import { dukanKaHisab } from "./dukan-ka-hisab";
import { dukanSoftware } from "./dukan-software";
import { udhaarWapas } from "./udhaar-wapas";

/**
 * Pages in Urdu written with English letters, the way many people type in a search.
 * Each one says the same as an English and an Urdu page, and is named by its last word.
 * There are few, because each needs a page that people really look for in these words.
 */
export const romanPages: Record<"home" | "dukan-ka-hisab-kitab" | "udhaar-wapas-kaise-lein", Topic<string>> = {
  home: dukanSoftware,
  "dukan-ka-hisab-kitab": dukanKaHisab,
  "udhaar-wapas-kaise-lein": udhaarWapas,
};
export type RomanName = keyof typeof romanPages;

/** The few words around every page, in the same writing. */
export const romanWords = {
  questionsTitle: "Dukandar yeh poochte hain",
  moreTitle: "Aage parhein",
  lastTitle: "Aaj hi apni dukan ka hisab barabar karein.",
  lastText: "Tarazu hamara dukan ka software hai. Yeh bill banata hai, stock ginta hai aur udhaar khata khud likhta hai.",
};
