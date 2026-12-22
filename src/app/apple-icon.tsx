import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** The home screen icon, for phones that do not take an SVG. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5b51b" }}>
        <svg width="360" height="360" viewBox="4 6 32 28" fill="#161b1a">
          <rect x="6" y="9" width="28" height="4" rx="2" />
          <rect x="18" y="9" width="4" height="23" rx="2" />
          <path d="M6 18h9.5a4.75 5.5 0 0 1-9.5 0Z" />
          <path d="M24.5 18H34a4.75 5.5 0 0 1-9.5 0Z" />
        </svg>
      </div>
    ),
    size,
  );
}
