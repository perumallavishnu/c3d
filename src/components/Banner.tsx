import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import type { Banner as B } from "@prisma/client";

// Owner-scheduled festival banners. Tones are seasonal; "clay" is the stored name of the everyday tone.
const TONES: Record<string, { box: string; eyebrow: string; body: string; btn: string; art: string[] }> = {
  clay: { box: "bg-accent-soft text-ink", eyebrow: "text-accent-ink", body: "text-ink-2", btn: "btn-ink", art: ["var(--color-accent)", "var(--color-ink)"] },
  marigold: { box: "bg-paper-2 text-ink", eyebrow: "text-muted", body: "text-ink-2", btn: "btn-ink", art: ["var(--color-gold)", "var(--color-ink)"] },
  indigo: { box: "bg-indigo text-paper", eyebrow: "text-gold", body: "text-paper/80", btn: "btn-paper", art: ["var(--color-gold)", "var(--color-paper)"] },
  leaf: { box: "bg-leaf-soft text-ink", eyebrow: "text-leaf", body: "text-ink-2", btn: "btn-ink", art: ["var(--color-leaf)", "var(--color-ink)"] },
};

/** With no image, the banner shows a name plate being printed: the most gifted product. */
function PlateArt({ colors }: { colors: string[] }) {
  return (
    <svg viewBox="0 0 220 120" className="h-full max-h-44 w-full" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x="20" y={98 - i * 12} width="180" height="1" fill={colors[0]} opacity={0.5 + i * 0.07} />
      ))}
      <rect x="44" y="40" width="132" height="34" fill="none" stroke={colors[1]} strokeWidth="1.2" />
    </svg>
  );
}

export function Banner({ b }: { b: B }) {
  const t = TONES[b.tone] ?? TONES.clay;
  return (
    <section className={`relative overflow-hidden rounded-[var(--radius-card)] ${t.box}`}>
      <div className="grid items-center gap-6 p-6 md:grid-cols-[1.3fr_1fr] md:p-10">
        <div>
          {b.eyebrow ? <p className={`eyebrow ${t.eyebrow}`}>{b.eyebrow}</p> : null}
          <h2 className="display mt-2 text-[clamp(1.8rem,1.3rem+2vw,3rem)]">{b.title}</h2>
          {b.body ? <p className={`mt-3 max-w-[52ch] text-[15px] leading-relaxed ${t.body}`}>{b.body}</p> : null}
          {b.ctaLabel && b.ctaHref ? (
            <Link href={b.ctaHref} className={`btn mt-6 ${t.btn}`}>
              {b.ctaLabel} <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        {b.imageUrl ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)]">
            <Image src={b.imageUrl} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        ) : (
          <div className="hidden md:block" data-reveal="layers">
            <PlateArt colors={t.art} />
          </div>
        )}
      </div>
    </section>
  );
}
