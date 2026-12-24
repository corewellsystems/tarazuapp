import { ImageResponse } from "next/og";
import { LogoPicture } from "@/components/logo-picture";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** The home screen icon, for phones that do not take an SVG. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff" }}>
        <LogoPicture height={248} />
      </div>
    ),
    size,
  );
}
