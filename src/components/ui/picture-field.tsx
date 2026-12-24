"use client";

import { ImageIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { callApi } from "@/lib/api";
import { pictureUrl } from "@/lib/picture-url";
import { useErrorText } from "@/logic/use-error-text";

type PictureFieldProps = {
  label: string;
  hint?: string;
  error?: string;
  optionalText?: string;
  className?: string;
  /** The saved picture's key. */
  value: string | null;
  onChange: (key: string | null) => void;
};

/** Uploads a picture as soon as it is chosen, and keeps its key. */
export function PictureField(props: PictureFieldProps) {
  const t = useTranslations("Common");
  const errorText = useErrorText();
  const id = useId();
  const [isUploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setProblem(undefined);
    const form = new FormData();
    form.set("file", file);
    const result = await callApi<{ key: string }>("POST", "/api/v1/files", form);
    setUploading(false);
    if (result.error) setProblem(errorText(result.error));
    else props.onChange(result.data.key);
  }

  const error = problem ?? props.error;
  return (
    <div className={props.className}>
      <p className="mb-1 font-medium">
        {props.label}
        {props.optionalText && <span className="ms-1.5 text-sm font-normal text-soft">({props.optionalText})</span>}
      </p>
      <label
        htmlFor={id}
        className="flex min-h-20 cursor-pointer items-center gap-4 rounded-xl border border-dashed border-line-strong p-3 hover:border-ink has-focus-visible:outline-3 has-focus-visible:outline-ink"
      >
        {props.value ? (
          // The picture is private, so it comes through our own API and not next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pictureUrl(props.value)} alt="" className="h-16 w-16 rounded-lg object-cover" />
        ) : (
          <span className="grid h-16 w-16 place-items-center rounded-lg bg-canvas text-soft">
            <ImageIcon size={28} />
          </span>
        )}
        <span className="font-medium">
          {isUploading ? t("saving") : props.value ? t("changePicture") : t("addPicture")}
        </span>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={isUploading}
          onChange={(event) => upload(event.target.files?.[0])}
        />
      </label>
      {(error ?? props.hint) && <p className={`mt-1 text-sm ${error ? "text-owed" : "text-soft"}`}>{error ?? props.hint}</p>}
    </div>
  );
}
