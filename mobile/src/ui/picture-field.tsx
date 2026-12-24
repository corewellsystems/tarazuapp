import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { ApiError } from "@/lib/api";
import { callApi } from "~/lib/server";
import { colors, radius } from "~/theme";
import { Button } from "./button";
import { CameraIcon, ImageIcon } from "./icons";
import { ErrorNote } from "./layout";
import { Picture } from "./picture";
import { T } from "./text";

/** Sharp on every screen, and quick to send on a slow connection. */
const widest = 1200;

/** A phone's camera makes pictures of many megabytes. This makes a small one from it. */
async function smallPicture(picture: ImagePicker.ImagePickerAsset): Promise<File> {
  const work = ImageManipulator.manipulate(picture.uri);
  if (picture.width > widest) work.resize({ width: widest });
  const saved = await (await work.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.75 });
  return new File(saved.uri);
}

/** Uploads a picture as soon as it is taken or chosen, and keeps its key. */
export function PictureField({ label, value, onChange }: { label: string; value: string | null; onChange: (key: string | null) => void }) {
  const t = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const [isUploading, setUploading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function pick(from: "camera" | "phone") {
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1] };
    if (from === "camera" && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return;
    const result = from === "camera" ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    const picture = result.assets?.[0];
    if (!picture) return;

    setUploading(true);
    setError(null);
    const form = new FormData();
    form.append("file", await smallPicture(picture));
    const answer = await callApi<{ key: string }>("POST", "/api/v1/files", form);
    setUploading(false);
    if (answer.error) setError(answer.error);
    else onChange(answer.data.key);
  }

  return (
    <View style={styles.all}>
      <T weight="medium">{label}</T>
      <View style={styles.row}>
        {value ? (
          <Picture pictureKey={value} style={styles.picture} />
        ) : (
          <View style={[styles.picture, styles.none]}>
            <ImageIcon size={30} color={colors.soft} />
          </View>
        )}
        <View style={styles.buttons}>
          {isUploading ? (
            <T tone="soft">{t("saving")}</T>
          ) : (
            <>
              <Button small icon={CameraIcon} label={tPhone("takePicture")} onPress={() => pick("camera")} />
              <Button small icon={ImageIcon} label={tPhone("fromGallery")} onPress={() => pick("phone")} />
              {value && <Button small look="quiet" label={t("remove")} onPress={() => onChange(null)} />}
            </>
          )}
        </View>
      </View>
      <ErrorNote error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: 6 },
  row: { flexDirection: "row", gap: 14, alignItems: "center" },
  picture: { width: 96, height: 96, borderRadius: radius.normal, backgroundColor: colors.canvas },
  none: { alignItems: "center", justifyContent: "center" },
  buttons: { flex: 1, gap: 8 },
});
