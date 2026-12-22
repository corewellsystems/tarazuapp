"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";

type CameraScanProps = { open: boolean; onClose: () => void; onCode: (code: string) => void };

/** Reads barcodes with the phone's camera, for shops without a scanner. */
export function CameraScan({ open, onClose, onCode }: CameraScanProps) {
  const t = useTranslations("Sale");
  return (
    <Dialog open={open} onClose={onClose} title={t("scanCamera")}>
      <Camera
        onCode={(code) => {
          onCode(code);
          onClose();
        }}
      />
      <p className="mt-3 text-center text-soft">{t("scanHint")}</p>
    </Dialog>
  );
}

async function makeReader() {
  const { BarcodeDetector, prepareZXingModule } = await import("barcode-detector/ponyfill");
  // The reader comes from our own site, so it works offline and from no other server.
  prepareZXingModule({ overrides: { locateFile: (path: string) => (path.endsWith(".wasm") ? "/scan/zxing_reader.wasm" : path) } });
  return new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "itf", "qr_code"] });
}

function Camera({ onCode }: { onCode: (code: string) => void }) {
  const t = useTranslations("Sale");
  const video = useRef<HTMLVideoElement>(null);
  const report = useRef(onCode);
  const [hasFailed, setFailed] = useState(false);

  useEffect(() => {
    report.current = onCode;
  });

  useEffect(() => {
    let isOpen = true;
    let stream: MediaStream | undefined;

    async function start() {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const screen = video.current;
      if (!isOpen || !screen) return stream.getTracks().forEach((track) => track.stop());
      screen.srcObject = stream;
      await screen.play();

      const reader = await makeReader();
      while (isOpen) {
        const [code] = await reader.detect(screen).catch(() => []);
        if (code && isOpen) {
          navigator.vibrate?.(60);
          return report.current(code.rawValue);
        }
        await new Promise((resolve) => setTimeout(resolve, 120));
      }
    }
    start().catch(() => setFailed(true));

    return () => {
      isOpen = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  if (hasFailed) return <p className="rounded-xl bg-owed-tint px-4 py-3 text-owed">{t("noCamera")}</p>;
  return <video ref={video} muted playsInline className="aspect-4/3 w-full rounded-xl bg-ink object-cover" />;
}
