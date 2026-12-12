import { brand } from "@/lib/brand";

/** Mark: a sphere half built from print layers, the outline of what it will become above.
 *  Independent of the shop name, so it survives a rename. Pass `mono` for one-colour use. */
const R = 14;
const CY = 16;
// Layer bands from the bottom of the sphere upward: y of each band's top edge.
export const MARK_BANDS = [24.2, 20.4, 16.6, 12.8] as const;
const RIN = 12; // inside the stroke, with a hair of air
const chord = (y: number) => 2 * Math.sqrt(Math.max(0, RIN * RIN - (y - CY) ** 2));

export function Mark({ size = 30, mono, accent }: { size?: number; mono?: string; accent?: string }) {
  const ink = mono ?? "var(--color-ink)";
  const top = mono ?? accent ?? "var(--color-gold)";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <circle cx="16" cy={CY} r={R - 0.6} fill="none" stroke={ink} strokeWidth="1.2" />
      {MARK_BANDS.map((y, i) => {
        // Width at the band's widest edge, so each band sits inside the outline.
        const w = Math.min(chord(y), chord(y + 2.6));
        return <rect key={y} x={16 - w / 2} y={y} width={w} height={2.6} fill={i === MARK_BANDS.length - 1 ? top : ink} />;
      })}
    </svg>
  );
}

/** Wordmark: the name in spaced serif capitals, the way fine shops sign their doors. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Mark />
      <span className="font-display text-[1.45rem] font-semibold leading-none tracking-[0.2em] text-ink [font-variant-numeric:lining-nums]">{brand.name.toUpperCase()}</span>
    </span>
  );
}
