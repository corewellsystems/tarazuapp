import { getRandomValues } from "expo-crypto";

/** The phone's JavaScript has no safe random numbers of its own. New IDs need them. */
if (!globalThis.crypto) Object.assign(globalThis, { crypto: { getRandomValues } });

/** It also cannot choose between "1 bill" and "2 bills". English and Urdu both follow this one rule. */
if (!Intl.PluralRules) {
  class PluralRules {
    select(count: number) {
      return count === 1 ? "one" : "other";
    }
  }
  Object.assign(Intl, { PluralRules });
}
