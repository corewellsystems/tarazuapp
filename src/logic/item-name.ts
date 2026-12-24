/** The name of an item or a shop in a language. Without an Urdu name it is the English one. */
export const nameIn = (locale: string, named: { name: string; nameUr: string | null }) => (locale === "ur" ? (named.nameUr ?? named.name) : named.name);
