import { ImageResponse } from "next/og";

export const alt = "Tarazu: shop software for Pakistan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares the link on WhatsApp or Facebook. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 90, background: "#f5b51b", color: "#161b1a" }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 620 }}>
          <div style={{ fontSize: 92, fontWeight: 700 }}>Tarazu</div>
          <div style={{ fontSize: 44, marginTop: 16, lineHeight: 1.25 }}>Your shop’s hisaab, always balanced.</div>
          <div style={{ fontSize: 28, marginTop: 40 }}>Powered by Corewell Systems</div>
        </div>
        <svg width="360" height="198" viewBox="0 0 240 132">
          <g fill="#161b1a">
            <rect x="117" y="26" width="6" height="96" />
            <rect x="86" y="122" width="68" height="6" rx="3" />
            <rect x="32" y="22.5" width="176" height="7" rx="3.5" />
            <circle cx="120" cy="26" r="8" />
            <path d="M6 72h60a30 18 0 0 1-60 0Z" />
            <path d="M174 72h60a30 18 0 0 1-60 0Z" />
          </g>
          <path d="M12 72 36 26 60 72M180 72 204 26 228 72" fill="none" stroke="#161b1a" strokeWidth="2" />
        </svg>
      </div>
    ),
    size,
  );
}
