// A finished piece in the studio's drawing language: a sphere of hairline print layers,
// one brass layer at the equator. Static: inner pages stay still while people read.
const R = 120;
const N = 44;

export function SphereFigure({ className = "" }: { className?: string }) {
  const lines = Array.from({ length: N }, (_, i) => {
    const y = 150 - R + (i + 0.5) * ((2 * R) / N);
    const half = Math.sqrt(Math.max(0, R * R - (y - 150) ** 2));
    return { y, half, gold: i === Math.floor(N / 2) };
  });
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      {lines.map((l, i) => (
        <line key={i} x1={150 - l.half} x2={150 + l.half} y1={l.y} y2={l.y} stroke={l.gold ? "var(--color-gold)" : "var(--color-ink)"} strokeWidth={l.gold ? 1.8 : 0.75} opacity={l.gold ? 1 : 0.5} />
      ))}
    </svg>
  );
}
