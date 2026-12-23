import Link from "next/link";
import { ArrowRight, ShieldCheck, SealCheck, Truck, ArrowsClockwise, UploadSimple, Sticker, Ruler, Cube as CubeIcon } from "@phosphor-icons/react/dist/ssr";
import { HeroObject } from "@/components/HeroObject";
import { ProductCard } from "@/components/ProductCard";
import { Banner } from "@/components/Banner";
import { CustomTile } from "@/components/CustomTile";
import { Rail } from "@/components/Rail";
import { StampLine } from "@/components/StampLine";
import { ProductArt } from "@/components/ProductArt";
import { Cube } from "@/components/Logo";
import { brand } from "@/lib/brand";
import { db } from "@/lib/db";
import { activeBanners, giftProducts, homeSections, newArrivals, trendingProducts, visibleCategories } from "@/lib/catalog";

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
  const [banners, sections, categories, trending, gifts, recent] = await Promise.all([activeBanners(), homeSections(), visibleCategories(), trendingProducts(8), giftProducts(6), newArrivals(16)]);
  const fresh = recent.filter((p) => !trending.some((t) => t.id === p.id)).slice(0, 8);
  const samples = await db.product.findMany({ where: { status: "ACTIVE" }, distinct: ["categoryId"], orderBy: [{ featured: "desc" }, { createdAt: "asc" }], select: { slug: true, categoryId: true } });
  const giftCount = await db.product.count({ where: { status: "ACTIVE", gift: true } });
  const BOX_ICONS = [Sticker, CubeIcon, Ruler];

  return (
    <>
      {/* Hero: the promise on the left, the signature drawing on stone on the right */}
      <section className="mx-auto grid max-w-[1320px] items-center gap-x-14 gap-y-8 px-[var(--gutter)] pb-10 pt-8 md:grid-cols-[1.15fr_1fr] md:pb-14 md:pt-12">
        <div>
          <p className="eyebrow" data-reveal="fade" data-intro>Made to order · Delivered across India</p>
          <h1 className="display mt-4 max-w-[19ch] text-[length:var(--t-xl)]" data-split="lines" data-intro>
            Personal pieces, <em>made to last.</em>
          </h1>
          <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-ink-2">
            Name plates, photo lamps, idols and useful things for the home, printed to order in our studio and finished by hand.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-ink">
              Shop the collection <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/gifts" className="btn btn-ghost">
              Find a gift
            </Link>
          </div>
          <p className="mt-5 text-[13px] text-muted">Free delivery above ₹999 · Most orders dispatched in 2 to 4 days</p>
        </div>
        <figure className="relative aspect-[16/11] overflow-hidden rounded-[var(--radius-card)] bg-paper-2 md:aspect-[5/4]">
          <span className="tape absolute left-4 top-4 z-10">Printed to order</span>
          <div className="absolute inset-[10%_14%_16%]">
            <HeroObject />
          </div>
          <figcaption className="absolute inset-x-5 bottom-4 flex items-baseline justify-between gap-4">
            <span className="eyebrow">Built in 0.2 mm layers</span>
            <span className="eyebrow">Finished by hand</span>
          </figcaption>
        </figure>
      </section>

      <StampLine />

      {/* Categories: a gapless 4 x 2 grid (7 categories + Gifts) on desktop, 2 x 4 on phones */}
      <section aria-labelledby="cat-h" className="mx-auto mt-12 max-w-[1320px] px-[var(--gutter)] md:mt-16">
        <div className="flex items-end justify-between gap-4">
          <h2 id="cat-h" className="display text-[length:var(--t-l)]">Shop by category</h2>
          <Link href="/shop" className="draw shrink-0 text-[13px] font-bold uppercase tracking-[0.12em]">All designs</Link>
        </div>
        <ul className="mt-6 grid grid-flow-dense grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <li>
            <Link href="/gifts" className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-kraft-soft p-4 md:p-5">
              <span className="tape absolute right-2 top-3">New</span>
              <span className="grid aspect-[5/3] place-items-center">
                <Cube size={64} className="text-[#3b2f22] transition-transform duration-700 ease-out group-hover:-rotate-6 group-hover:scale-110" />
              </span>
              <span className="mt-3 block text-[16px] font-bold">Gifts</span>
              <span className="num block text-[12.5px] text-ink-2">{giftCount} gift ideas</span>
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/shop/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] bg-card p-4 shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-ink)] md:p-5">
                <span className="block aspect-[5/3] overflow-hidden rounded-[4px]">
                  <span className="block h-full transition-transform duration-700 ease-out group-hover:scale-105">
                    <ProductArt category={c.slug} slug={samples.find((p) => p.categoryId === c.id)?.slug} />
                  </span>
                </span>
                <span className="mt-3 block text-[16px] font-bold">{c.name}</span>
                <span className="num block text-[12.5px] text-muted">{c._count.products} {c._count.products === 1 ? "design" : "designs"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Trending: what people are ordering now */}
      {trending.length ? (
        <section aria-labelledby="trend-h" className="mx-auto mt-16 max-w-[1320px] px-[var(--gutter)] md:mt-24">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="trend-h" className="display text-[length:var(--t-l)]">Trending now</h2>
              <p className="mt-1.5 text-[15px] text-muted">What people are ordering this month</p>
            </div>
            <Link href="/shop?sort=featured" className="draw shrink-0 text-[13px] font-bold uppercase tracking-[0.12em]">View all</Link>
          </div>
          <div className="mt-6">
            <Rail label="Trending products">
              {trending.map((p, i) => (
                <ProductCard key={p.id} p={p} priority={i < 2} tag={i < 3 ? "Trending" : undefined} />
              ))}
            </Rail>
          </div>
        </section>
      ) : null}

      {/* Gifts: kraft panel with what we make as gifts, next to a few gift pieces */}
      {gifts.length ? (
        <section aria-labelledby="gift-h" className="mx-auto mt-16 max-w-[1320px] px-[var(--gutter)] md:mt-24">
          <div className="grid gap-6 overflow-hidden rounded-[var(--radius-card)] bg-kraft-soft p-5 md:grid-cols-[minmax(0,340px)_1fr] md:gap-10 md:p-10">
            <div className="flex flex-col">
              <span className="tape self-start">Gift ready</span>
              <h2 id="gift-h" className="display mt-5 text-[length:var(--t-l)]">Gifts that feel <em>made for them</em></h2>
              <ul className="mt-5 grid gap-2.5 text-[15px] text-ink-2">
                <li>Photo lamps that light up their picture</li>
                <li>God photos and idols for the pooja room</li>
                <li>Name plates and keychains with their name</li>
                <li>Anything custom, from your idea or file</li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3 md:mt-auto md:pt-8">
                <Link href="/gifts" className="btn btn-ink">Shop gifts <ArrowRight size={16} aria-hidden="true" /></Link>
                <Link href="/custom" className="btn btn-ghost">Custom gift</Link>
              </div>
            </div>
            <div className="min-w-0">
              <Rail label="Gift ideas">
                {gifts.map((p) => (
                  <ProductCard key={p.id} p={p} tag="Gift" />
                ))}
              </Rail>
            </div>
          </div>
        </section>
      ) : null}

      {/* Trust: four promises, kept in the policies */}
      <section aria-labelledby="trust-h" className="mt-16 border-y border-line bg-card md:mt-24">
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

      {sections.map((s, idx) => {
        const items = s.items.slice(0, 4);
        const gap = items.length % 4 === 0 ? 0 : 4 - (items.length % 4);
        const more = s.kind === "CATEGORY" && s.category ? { href: `/shop/${s.category.slug}`, label: `View all ${s.category.name.toLowerCase()}` } : { href: "/shop", label: "View the full collection" };
        return (
          <section key={s.id} className="mx-auto mt-16 max-w-[1320px] px-[var(--gutter)] md:mt-24">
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

      {/* In every box: the unboxing promise, on kraft like the box itself */}
      <section aria-labelledby="box-h" className="mt-20 bg-kraft-soft md:mt-28">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-[var(--gutter)] py-14 md:grid-cols-[1fr_1.4fr] md:items-center md:py-20">
          <div>
            <span className="tape tape--ink">In every box</span>
            <h2 id="box-h" className="display mt-5 text-[length:var(--t-l)]">Opening it is <em>half the fun</em></h2>
            <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-ink-2">
              Every order leaves the studio in a kraft box stamped by hand with our roller, sealed with yellow tape, with a few extras inside.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {brand.inTheBox.map((b, i) => {
              const Icon = BOX_ICONS[i % BOX_ICONS.length];
              return (
                <li key={b.title} className="rounded-[var(--radius-card)] bg-paper p-5" data-reveal="up" data-delay={String(i * 0.06)}>
                  <Icon size={30} weight="light" aria-hidden="true" />
                  <p className="mt-5 font-bold">{b.title}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{b.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* New arrivals */}
      {fresh.length ? (
        <section aria-labelledby="new-h" className="mx-auto mt-16 max-w-[1320px] px-[var(--gutter)] md:mt-24">
          <div className="flex items-end justify-between gap-4">
            <h2 id="new-h" className="display text-[length:var(--t-l)]">New in the studio</h2>
            <Link href="/shop?sort=new" className="draw shrink-0 text-[13px] font-bold uppercase tracking-[0.12em]">View all</Link>
          </div>
          <div className="mt-6">
            <Rail label="New arrivals">
              {fresh.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </Rail>
          </div>
        </section>
      ) : null}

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
