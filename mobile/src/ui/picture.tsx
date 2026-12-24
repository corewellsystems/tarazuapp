import { Image, type ImageProps } from "expo-image";
import { pictureUrl } from "@/lib/picture-url";
import { accessHeaders, server } from "~/lib/server";

/** A shop's own private picture. It needs the login, like everything else. */
export function Picture({ pictureKey, ...props }: Omit<ImageProps, "source"> & { pictureKey: string }) {
  return <Image source={{ uri: server + pictureUrl(pictureKey), headers: accessHeaders(), cacheKey: pictureKey }} contentFit="cover" transition={120} {...props} />;
}
