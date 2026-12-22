import "server-only";
import { AwsClient } from "aws4fetch";
import { uuidv7 } from "uuidv7";
import { AppError } from "./errors";

const largest = 4 * 1024 * 1024; // 4 MB

/** The first bytes of each picture type. A renamed file does not get past this. */
const pictureTypes = [
  { type: "image/jpeg", extension: "jpg", matches: (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/png", extension: "png", matches: (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e },
  {
    type: "image/webp",
    extension: "webp",
    matches: (b: Uint8Array) => String.fromCharCode(...b.slice(0, 4), ...b.slice(8, 12)) === "RIFFWEBP",
  },
];

/** Signs a request to the private storage and sends it. */
async function askStorage(key: string, options: { method: "GET" | "PUT"; type?: string; bytes?: Uint8Array<ArrayBuffer> }): Promise<Response> {
  const client = new AwsClient({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    region: process.env.AWS_REGION,
    service: "s3",
  });
  const { method, type, bytes } = options;
  const address = `${process.env.AWS_ENDPOINT_URL_S3}/${process.env.S3_BUCKET}/${key}`;
  const signed = await client.sign(address, { method, body: bytes, headers: type ? { "Content-Type": type } : {} });
  // The bytes are given again here. Sending the signed request itself would
  // stream them without a size, which the storage refuses.
  return fetch(signed.url, { method, headers: signed.headers, body: bytes, cache: "no-store" });
}

/** Saves a picture privately and gives its key. The folder is the business ID. */
export async function savePicture(businessId: string, file: File): Promise<string> {
  if (file.size > largest) throw new AppError("file_too_large", 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const picture = pictureTypes.find((one) => one.matches(bytes));
  if (!picture) throw new AppError("not_a_picture", 415);

  const key = `${businessId}/${uuidv7()}.${picture.extension}`;
  const response = await askStorage(key, { method: "PUT", type: picture.type, bytes });
  if (!response.ok) throw new Error(`Picture was not saved: ${response.status} ${await response.text()}`);
  return key;
}

export async function readPicture(key: string): Promise<Response> {
  const response = await askStorage(key, { method: "GET" });
  if (!response.ok) throw new AppError("not_found", 404);
  const picture = pictureTypes.find((one) => key.endsWith(`.${one.extension}`));
  return new Response(response.body, {
    headers: {
      "Content-Type": picture?.type ?? "application/octet-stream",
      // A key is never reused, so a browser can keep the picture.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
