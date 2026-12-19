import { ImageResponse } from "next/og";
import { LOGO } from "@/components/logo-paths";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon: the C3D WORLD lockup in paper on ink (no rounded corners: iOS masks it).
export default function AppleIcon() {
  const w = 120;
  const h = (w * LOGO.height) / LOGO.width;
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, background: "#151412", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={w} height={h} viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} fill="#FBFAF7">
          <path d={LOGO.c3d} />
          <path d={LOGO.world} />
        </svg>
      </div>
    ),
    size,
  );
}
