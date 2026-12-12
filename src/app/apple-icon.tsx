import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon: the half-built sphere mark on ink (no rounded corners: iOS masks it).
export default function AppleIcon() {
  const band = (w: number, top: number, bg: string) => (
    <div style={{ position: "absolute", left: 90 - w / 2, top, width: w, height: 13, background: bg }} />
  );
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, background: "#151412", position: "relative", display: "flex" }}>
        <div style={{ position: "absolute", left: 31, top: 31, width: 118, height: 118, borderRadius: 59, border: "6px solid #FBFAF7" }} />
        {band(46, 124, "#FBFAF7")}
        {band(85, 107, "#FBFAF7")}
        {band(100, 90, "#FBFAF7")}
        {band(98, 73, "#A88A52")}
      </div>
    ),
    size,
  );
}
