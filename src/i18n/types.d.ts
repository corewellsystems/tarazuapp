import type { Messages } from "../messages";
import type { Locale } from "./locales";

// A missing or misspelled text key becomes a type error.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
