import { nameIn } from "@/logic/item-name";
import { isUrdu } from "./language";

/** An item's name in the language of the app. */
export const nameOf = (item: { name: string; nameUr: string | null }) => nameIn(isUrdu ? "ur" : "en", item);
