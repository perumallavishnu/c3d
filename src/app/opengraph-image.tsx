import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = `${brand.name}: personalised gifts and home pieces, made to order`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card: warm white, the name in spaced capitals, the half-built sphere mark.
export default function OgImage() {
  const band = (w: number, top: number, bg: string) => (
    <div style={{ position: "absolute", left: 930 - w / 2, top, width: w, height: 30, background: bg }} />
  );
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, background: "#FBFAF7", display: "flex", position: "relative", fontFamily: "serif" }}>
        <div style={{ position: "absolute", left: 80, top: 96, display: "flex", flexDirection: "column", color: "#151412" }}>
          <div style={{ fontSize: 30, letterSpacing: 12, color: "#6B655C" }}>{brand.name.toUpperCase()}</div>
          <div style={{ fontSize: 84, marginTop: 36, maxWidth: 620, lineHeight: 1.04 }}>Personal pieces, made to order.</div>
          <div style={{ fontSize: 28, marginTop: 34, maxWidth: 560, color: "#3A3732", fontFamily: "sans-serif", lineHeight: 1.4 }}>
            Name plates, photo lamps and idols, finished by hand and delivered across India.
          </div>
        </div>
        <div style={{ position: "absolute", left: 790, top: 175, width: 280, height: 280, borderRadius: 140, border: "5px solid #151412" }} />
        {band(110, 392, "#151412")}
        {band(200, 352, "#151412")}
        {band(240, 312, "#151412")}
        {band(236, 272, "#A88A52")}
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 1200, height: 14, background: "#1F4A3A" }} />
      </div>
    ),
    size,
  );
}
