import { Star } from "@phosphor-icons/react/dist/ssr";

/** Read-only star row. The label carries the value for screen readers. */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-gold" role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} weight={value >= i - 0.25 ? "fill" : value >= i - 0.75 ? "duotone" : "light"} aria-hidden="true" />
      ))}
    </span>
  );
}
