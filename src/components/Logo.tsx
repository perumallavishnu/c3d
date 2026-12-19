import { LOGO } from "@/components/logo-paths";

/** The C3D WORLD lockup: C3D in Iosevka Charon Mono over WORLD in Inria Sans, same width.
 *  Drawn as outlines, so it is sharp at any size and never flashes a fallback font.
 *  Colour follows `currentColor`; set `height` in px. */
export function Logo({ height = 40, className = "" }: { height?: number; className?: string }) {
  return (
    <svg
      height={height}
      width={(height * LOGO.width) / LOGO.height}
      viewBox={`0 0 ${LOGO.width} ${LOGO.height}`}
      fill="currentColor"
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
    >
      <path d={LOGO.c3d} />
      <path d={LOGO.world} />
    </svg>
  );
}

/** Short mark: C3D alone, for tight spaces. */
export function Mark({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      height={size}
      width={(size * LOGO.width) / LOGO.markHeight}
      viewBox={`0 0 ${LOGO.width} ${LOGO.markHeight}`}
      fill="currentColor"
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
    >
      <path d={LOGO.c3d} />
    </svg>
  );
}
