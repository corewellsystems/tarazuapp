import { IBM_Plex_Sans, Noto_Nastaliq_Urdu } from "next/font/google";

// adjustFontFallback adds Arial, which has its own Arabic letters and would
// replace Nastaliq in Urdu text. So it is off.
export const latin = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-latin",
  adjustFontFallback: false,
});

export const urdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-urdu",
  preload: false,
  adjustFontFallback: false,
});
