// Drawn product art, used until real photos are uploaded: a fine line drawing of each piece's
// silhouette, built from hairline print layers. One shape per product, then per category.
const BY_PRODUCT: Record<string, number[]> = {
  "family-door-name-plate": [0.94, 0.94, 0.94, 0.94],
  "desk-name-block": [0.5, 0.6, 0.7, 0.8, 0.9],
  "name-keychain": [0.16, 0.16, 0.78, 0.78, 0.78],
  "bike-number-keychain": [0.16, 0.16, 0.9, 0.9, 0.9, 0.9],
  "lithophane-moon-lamp": [0.4, 0.72, 0.9, 0.96, 0.9, 0.72, 0.4, 0.34],
  "lithophane-frame-lamp": [0.68, 0.68, 0.68, 0.68, 0.68, 0.92],
  "god-photo-lamp": [0.5, 0.62, 0.68, 0.68, 0.68, 0.68, 0.94],
  "ganesha-idol": [0.22, 0.36, 0.3, 0.55, 0.66, 0.72, 0.68, 0.85, 0.95],
  "venkateswara-idol": [0.16, 0.24, 0.2, 0.3, 0.34, 0.36, 0.34, 0.38, 0.42, 0.62],
  "self-watering-planter": [0.92, 0.82, 0.77, 0.72, 0.67, 0.62],
  "honeycomb-desk-organiser": [0.3, 0.55, 0.55, 0.82, 0.82, 0.82],
  "bag-clips-set": [0.82, 0.82, 0.3, 0.3, 0.3, 0.3],
  "spiral-fruit-bowl": [1, 0.95, 0.85, 0.7, 0.5],
  "cable-tidy-set": [0.3, 0.62, 0.62, 0.3, 0.62, 0.62, 0.3],
  "custom-name-bookmark": [0.1, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28, 0.28],
  "signature-stamp": [0.3, 0.3, 0.3, 0.42, 0.86, 0.86],
};
const BY_CATEGORY: Record<string, number[]> = {
  "name-plates": [0.9, 0.9, 0.9, 0.9, 0.9],
  keychains: [0.25, 0.25, 0.7, 0.8, 0.8, 0.7],
  lamps: [0.4, 0.7, 0.85, 0.9, 0.85, 0.7, 0.4, 0.5],
  idols: [0.18, 0.3, 0.26, 0.5, 0.62, 0.7, 0.66, 0.8, 0.9],
  "desk-and-wall": [0.6, 0.6, 0.55, 0.55, 0.5, 0.5, 0.5],
  "home-helpers": [0.9, 0.8, 0.7, 0.6, 0.5],
  "stamps-bookmarks": [0.6, 0.35, 0.35, 0.35, 0.7, 0.7],
};
const PER_ROW = 4; // hairlines per silhouette row

export function ProductArt({ category, slug, label }: { category: string; slug?: string; label?: string }) {
  const rows = (slug && BY_PRODUCT[slug]) || BY_CATEGORY[category] || [0.4, 0.7, 0.9, 0.7, 0.4];
  const lines = rows.flatMap((w) => Array.from({ length: PER_ROW }, () => w));
  const step = Math.min(2.2, 60 / lines.length);
  const top = 50 - (lines.length * step) / 2;
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden bg-paper-2">
      <svg viewBox="0 0 100 100" className="h-[72%] w-[72%]" aria-hidden="true">
        {lines.map((w, i) => (
          <line key={i} x1={50 - w * 36} x2={50 + w * 36} y1={top + i * step} y2={top + i * step} stroke={i < PER_ROW ? "var(--color-gold)" : "var(--color-ink)"} strokeWidth={0.45} opacity={i < PER_ROW ? 1 : 0.5} />
        ))}
      </svg>
      {label ? <span className="eyebrow absolute bottom-4 left-4 !text-[10.5px]">{label}</span> : null}
    </div>
  );
}
