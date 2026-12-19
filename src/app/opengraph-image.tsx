import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";
import { LOGO } from "@/components/logo-paths";

export const alt = `${brand.name}: personalised gifts and home pieces, made to order`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card: warm white, the line on the left, the C3D WORLD lockup large on the right.
export default function OgImage() {
  const w = 330;
  const h = (w * LOGO.height) / LOGO.width;
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, background: "#FBFAF7", display: "flex", position: "relative" }}>
        <div style={{ position: "absolute", left: 80, top: 120, display: "flex", flexDirection: "column", color: "#151412" }}>
          <div style={{ fontSize: 80, maxWidth: 640, lineHeight: 1.05, letterSpacing: -2 }}>Personal pieces, made to order.</div>
          <div style={{ fontSize: 28, marginTop: 34, maxWidth: 560, color: "#3A3732", lineHeight: 1.4 }}>
            Name plates, photo lamps and idols, finished by hand and delivered across India.
          </div>
        </div>
        <svg style={{ position: "absolute", left: 790, top: (630 - h) / 2 }} width={w} height={h} viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} fill="#151412">
          <path d={LOGO.c3d} />
          <path d={LOGO.world} />
        </svg>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 1200, height: 14, background: "#1F4A3A" }} />
      </div>
    ),
    size,
  );
}
