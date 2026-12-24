import { ImageResponse } from "next/og";
import { LogoPicture } from "@/components/logo-picture";
import { logoColors } from "@/lib/logo-shapes";

export const alt = "Tarazu: shop software for Pakistan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares the link on WhatsApp or Facebook. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 90px", background: "#ffffff", color: logoColors.ink, borderBottom: `28px solid ${logoColors.brass}` }}>
        <LogoPicture height={150} withName />
        <div style={{ fontSize: 56, marginTop: 64, lineHeight: 1.2 }}>Your shop’s hisaab, always balanced.</div>
        <div style={{ fontSize: 30, marginTop: 28, color: "#57605d" }}>Powered by Corewell Systems</div>
      </div>
    ),
    size,
  );
}
