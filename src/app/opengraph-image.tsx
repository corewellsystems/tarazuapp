import { shareSize, sharePicture } from "@/lib/share-picture";
import { messagesFor } from "@/messages";

const { title, headline } = messagesFor("en").Home;

export const alt = title;
export const size = shareSize;
export const contentType = "image/png";

/** The main share picture. */
export default function Image() {
  return sharePicture(headline);
}
