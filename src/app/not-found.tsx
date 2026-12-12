import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="mx-auto grid max-w-[1320px] items-center gap-12 px-[var(--gutter)] py-20 md:grid-cols-[1.2fr_1fr] md:py-28">
      <div>
        <p className="eyebrow">Error 404</p>
        <h1 className="display mt-4 text-[length:var(--t-xl)]">We could not find that page.</h1>
        <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-ink-2">It may have moved, or the link may have a typo. The full collection is one click away, and our team is happy to help by email.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-ink">Shop the collection <ArrowRight size={16} aria-hidden="true" /></Link>
          <Link href="/" className="btn btn-ghost">Go to the home page</Link>
        </div>
      </div>
      {/* An unfinished object: only the first layers were printed. */}
      <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[360px]" aria-hidden="true">
        <circle cx="150" cy="150" r="118" fill="none" stroke="var(--color-line)" strokeWidth="1.2" strokeDasharray="3 6" />
        {Array.from({ length: 12 }, (_, i) => {
          const y = 262 - i * 6;
          const half = Math.sqrt(Math.max(0, 118 * 118 - (y - 150) ** 2));
          return <line key={i} x1={150 - half} x2={150 + half} y1={y} y2={y} stroke={i === 11 ? "var(--color-gold)" : "var(--color-ink)"} strokeWidth={i === 11 ? 1.6 : 0.8} opacity={i === 11 ? 1 : 0.55} />;
        })}
      </svg>
    </section>
  );
}
