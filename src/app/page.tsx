import Link from "next/link";
import { ArrowRight, ShieldCheck, SealCheck, Truck, ArrowsClockwise, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { HeroObject } from "@/components/HeroObject";
import { ProductCard } from "@/components/ProductCard";
import { Banner } from "@/components/Banner";
import { CustomTile } from "@/components/CustomTile";
import { activeBanners, homeSections, visibleCategories } from "@/lib/catalog";

export const dynamic = "force-dynamic";

// Promises the shop actually keeps (see /legal): shown once, near the top, where trust is decided.
const TRUST = [
  { icon: ShieldCheck, t: "Secure checkout", d: "UPI, cards and netbanking through Razorpay. We never see your card." },
  { icon: SealCheck, t: "Checked by hand", d: "Every piece is cleaned and inspected before it is packed." },
  { icon: Truck, t: "Tracked delivery", d: "Trusted courier across India, with the tracking link by email." },
  { icon: ArrowsClockwise, t: "Damage covered", d: "Arrived broken? We reprint or refund within 7 days of delivery." },
];

const STEPS = [
  { t: "Choose or upload", d: "Pick a design and add your name, or send us your own 3D file." },
  { t: "Made in the studio", d: "Printed to order in fine layers. Most pieces take 2 to 4 days." },
  { t: "Finished and packed", d: "Cleaned, checked by hand and packed in paper, not plastic." },
  { t: "Delivered to you", d: "Tracked courier anywhere in India, with updates by email." },
];

export default async function Home() {
  const [banners, sections, categories] = await Promise.all([activeBanners(), homeSections(), visibleCategories()]);

  return (
    <>
      {/* Hero: the promise on the left, the signature drawing on stone on the right */}
      <section className="mx-auto grid max-w-[1320px] items-center gap-x-14 gap-y-10 px-[var(--gutter)] pb-14 pt-10 md:grid-cols-[1.05fr_1fr] md:pb-20 md:pt-16">
        <div>
          <p className="eyebrow" data-reveal="fade" data-intro>Made to order · Delivered across India</p>
          <h1 className="display mt-5 text-[length:var(--t-xl)]" data-split="lines" data-intro>
            Personal pieces, <em>made to last.</em>
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink-2">
            Name plates for a new home, lamps that hold a family photo, idols for the pooja room and quiet everyday pieces. Each one is made to order in our studio and finished by hand.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-ink">
              Shop the collection <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/custom" className="btn btn-ghost">
              Request a custom piece
            </Link>
          </div>
          <p className="mt-6 text-[13px] text-muted">Free delivery on orders above ₹999 · Most orders dispatched in 2 to 4 days</p>
        </div>
        <figure className="relative aspect-[5/4] overflow-hidden rounded-[var(--radius-card)] bg-paper-2 md:aspect-[4/5]">
          <div className="absolute inset-[9%_12%_14%]">
            <HeroObject />
          </div>
          <figcaption className="absolute inset-x-5 bottom-4 flex items-baseline justify-between gap-4">
            <span className="eyebrow">Built in 0.2 mm layers</span>
            <span className="eyebrow">Finished by hand</span>
          </figcaption>
        </figure>
      </section>

      {/* Trust: four promises, kept in the policies */}
      <section aria-labelledby="trust-h" className="border-y border-line bg-card">
        <h2 id="trust-h" className="sr-only">Why you can order with confidence</h2>
        <ul className="mx-auto grid max-w-[1320px] gap-x-10 gap-y-7 px-[var(--gutter)] py-9 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST.map(({ icon: Icon, t, d }) => (
            <li key={t} className="flex gap-4">
              <Icon size={26} weight="light" aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
              <span>
                <span className="block text-[15px] font-semibold">{t}</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-muted">{d}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {banners.length > 0 ? (
        <div className="mx-auto mt-14 grid max-w-[1320px] gap-4 px-[var(--gutter)]">
          {banners.map((b) => (
            <Banner key={b.id} b={b} />
          ))}
        </div>
      ) : null}

      {/* Categories as an index: name, what it is, how many designs */}
      <section className="mx-auto mt-20 max-w-[1320px] px-[var(--gutter)] md:mt-28">
        <p className="eyebrow">The collection</p>
        <h2 className="display mt-3 text-[length:var(--t-l)]" data-split="lines">Shop by category</h2>
        <ul className="mt-8 grid grid-cols-1 border-t border-ink md:grid-cols-2 md:gap-x-12">
          {categories.map((c) => (
            <li key={c.id} className="min-w-0 border-b border-line">
              <Link href={`/shop/${c.slug}`} className="row flex items-center gap-4 px-2 py-5">
                <span className="min-w-0 flex-1">
                  <span className="display block text-[1.6rem] md:text-[1.85rem]">{c.name}</span>
                  {c.blurb ? <span className="mt-0.5 block truncate text-[14px] text-muted">{c.blurb}</span> : null}
                </span>
                <span className="num shrink-0 text-[13px] text-muted">{c._count.products} {c._count.products === 1 ? "design" : "designs"}</span>
                <ArrowRight size={18} aria-hidden="true" className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {sections.map((s, idx) => {
        const items = s.items.slice(0, 4);
        const gap = items.length % 4 === 0 ? 0 : 4 - (items.length % 4);
        const more = s.kind === "CATEGORY" && s.category ? { href: `/shop/${s.category.slug}`, label: `View all ${s.category.name.toLowerCase()}` } : { href: "/shop", label: "View the full collection" };
        return (
          <section key={s.id} className="mx-auto mt-20 max-w-[1320px] px-[var(--gutter)] md:mt-28">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="display text-[length:var(--t-l)]" data-split="lines">{s.title}</h2>
                {s.subtitle ? <p className="mt-2 text-[15px] text-muted">{s.subtitle}</p> : null}
              </div>
              <Link href={more.href} className="draw shrink-0 text-[13px] font-semibold uppercase tracking-[0.12em]">
                View all
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {items.map((p, i) => (
                <ProductCard key={p.id} p={p} priority={idx === 0 && i < 2} />
              ))}
              {gap ? <CustomTile span={gap} /> : null}
            </div>

            {/* After the first shelf: made-to-measure, the service that sets the studio apart */}
            {idx === 0 ? (
              <div className="mt-20 grid overflow-hidden rounded-[var(--radius-card)] bg-ink text-paper md:mt-28 md:grid-cols-[1.15fr_1fr]">
                <div className="p-8 md:p-14">
                  <p className="eyebrow !text-gold">Custom orders</p>
                  <h2 className="display mt-4 text-[clamp(2.2rem,1.4rem+2.8vw,3.8rem)]" data-split="lines">Have a design of your own?</h2>
                  <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-paper/75">
                    Send an STL or 3MF file and see an estimated price in under a minute, no account needed. Our team reviews every file and confirms the final price within one working day.
                  </p>
                  <Link href="/custom" className="btn btn-paper mt-8">
                    <UploadSimple size={16} aria-hidden="true" /> Get a quote
                  </Link>
                </div>
                <div className="flex flex-col justify-end gap-6 border-t border-paper/15 p-8 md:border-l md:border-t-0 md:p-14">
                  <p className="eyebrow !text-paper/60">Example estimate</p>
                  <dl className="grid gap-4 text-[15px]">
                    <div className="flex justify-between border-b border-paper/15 pb-3"><dt className="text-paper/65">File</dt><dd className="font-medium">cube_20mm.stl</dd></div>
                    <div className="flex justify-between border-b border-paper/15 pb-3"><dt className="text-paper/65">Volume</dt><dd className="num font-medium">8.0&nbsp;cm³</dd></div>
                    <div className="flex justify-between border-b border-paper/15 pb-3"><dt className="text-paper/65">Quantity and material</dt><dd className="font-medium">2 in PLA</dd></div>
                    <div className="flex items-baseline justify-between"><dt className="text-paper/65">Estimate</dt><dd className="num text-[2rem] font-semibold tracking-tight text-gold">₹247</dd></div>
                  </dl>
                </div>
              </div>
            ) : null}
          </section>
        );
      })}

      {/* How an order moves through the studio: a real sequence, so it is numbered */}
      <section className="mx-auto mt-24 max-w-[1320px] px-[var(--gutter)] md:mt-32">
        <p className="eyebrow">How it works</p>
        <h2 className="display mt-3 max-w-[18ch] text-[length:var(--t-l)]" data-split="lines">From your order to your door</h2>
        <ol className="mt-10 grid border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} className="border-b border-line py-7 sm:pr-8 lg:border-b-0" data-reveal="up" data-delay={String(i * 0.06)}>
              <span className="num display text-[2.2rem] text-gold">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-3 font-semibold">{s.t}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
