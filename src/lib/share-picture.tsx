import { ImageResponse } from "next/og";
import { LogoPicture } from "@/components/logo-picture";
import { messagesFor } from "@/messages";
import { logoColors } from "./logo-shapes";

export const shareSize = { width: 1200, height: 630 };
const { poweredBy } = messagesFor("en").Common;

/** What WhatsApp and Facebook show when someone sends a link: the logo and one line. */
export function sharePicture(line: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "80px 90px 64px", background: "linear-gradient(135deg, #ffffff 40%, #fdeaac)", color: logoColors.ink }}>
        <LogoPicture height={130} withName />
        <div style={{ fontSize: 66, lineHeight: 1.15, textWrap: "balance" }}>{line}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#57605d" }}>
          <span>tarazuapp.com</span>
          <span>{poweredBy}</span>
        </div>
      </div>
    ),
    shareSize,
  );
}
