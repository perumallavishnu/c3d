import { RecordView } from "@/components/RecordView";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { productInclude, fromPrice } from "@/lib/catalog";
import { AddToCart } from "@/components/AddToCart";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { brand } from "@/lib/brand";
import { getUser } from "@/lib/session";
import { canReview, productReviews } from "@/lib/reviews";
import { WishlistButton } from "@/components/WishlistButton";
import { ShareButton } from "@/components/ShareButton";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { ReviewForm } from "@/components/ReviewForm";
import { Stars } from "@/components/Stars";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  return db.product.findFirst({ where: { slug, status: "ACTIVE" }, include: productInclude });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.description.slice(0, 155), ...(p.images[0] ? { openGraph: { images: [p.images[0]] } } : {}) };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const [related, user, rv] = await Promise.all([
    db.product.findMany({ where: { status: "ACTIVE", categoryId: p.categoryId, NOT: { id: p.id } }, include: productInclude, take: 4 }),
    getUser(),
    productReviews(p.id),
  ]);
  const [saved, eligible, mine] = user
    ? await Promise.all([
        db.wishlistItem.findUnique({ where: { userId_productId: { userId: user.id, productId: p.id } } }).then(Boolean),
        canReview(user.id, p.id),
        db.review.findUnique({ where: { productId_userId: { productId: p.id, userId: user.id } } }),
      ])
    : [false, false, null];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images,
    brand: { "@type": "Brand", name: brand.name },
    offers: { "@type": "Offer", priceCurrency: "INR", price: (fromPrice(p) / 100).toFixed(2), availability: "https://schema.org/InStock", url: `${brand.siteUrl}/p/${p.slug}` },
    ...(rv.count ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rv.average.toFixed(1), reviewCount: rv.count } } : {}),
  };

  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-6  md:pt-10">
      <RecordView product={{ name: p.name, slug: p.slug, category: p.category.name, categorySlug: p.category.slug, image: p.images[0] ?? null, price: fromPrice(p), from: p.variants.length > 1 }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="text-sm font-medium text-ink-2" aria-label="Breadcrumb">
        <Link href="/shop" className="draw inline-block py-1">Shop</Link> <span aria-hidden="true">/</span>{" "}
        <Link href={`/shop/${p.category.slug}`} className="draw inline-block py-1">{p.category.name}</Link>
      </nav>
      <div className="mt-5 grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-14">
        <div className="grid gap-3">
          <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
            {p.images[0] ? <Image src={p.images[0]} alt={p.name} fill priority sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" /> : <ProductArt category={p.category.slug} slug={p.slug} label="Drawing · photo coming soon" />}
          </div>
          {p.images.length > 1 ? (
            <div className="grid grid-cols-4 gap-3">
              {p.images.slice(1, 5).map((src) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line">
                  <Image src={src} alt="" fill sizes="15vw" className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div className="md:pt-2">
          <h1 className="display text-[clamp(2.1rem,1.5rem+2.2vw,3.3rem)]">{p.name}</h1>
          {rv.count ? (
            <a href="#reviews" className="mt-2 inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
              <Stars value={rv.average} /> {rv.average.toFixed(1)} · {rv.count} {rv.count === 1 ? "review" : "reviews"}
            </a>
          ) : null}
          <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">{p.description}</p>
          <div className="mt-7">
            <AddToCart
              productId={p.id}
              basePaise={p.pricePaise}
              comparePaise={p.comparePaise}
              variants={p.variants.map((v) => ({ id: v.id, label: v.label, pricePaise: v.pricePaise, stock: v.stock }))}
              stock={p.stock}
              madeToOrder={p.madeToOrder}
              leadDays={p.leadDays}
              personalizable={p.personalizable}
              personalizationLabel={p.personalizationLabel}
              personalizationMax={p.personalizationMax}
            />
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1"><WishlistButton productId={p.id} initial={saved} /><ShareButton title={p.name} path={`/p/${p.slug}`} /></div>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink pt-5 text-sm">
            <dt className="text-muted">Material</dt>
            <dd className="font-medium">{p.material}</dd>
            <dt className="text-muted">Made in</dt>
            <dd className="font-medium">Our studio, {brand.city}</dd>
            <dt className="text-muted">Shipping</dt>
            <dd className="font-medium">Tracked, all India</dd>
            <dt className="text-muted">Returns</dt>
            <dd className="font-medium">
              <Link href="/legal/refunds" className="link">Damage and print faults covered</Link>
            </dd>
          </dl>
        </div>
      </div>

      <section id="reviews" className="mt-20 scroll-mt-28 border-t border-ink pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[length:var(--t-l)]">Reviews</h2>
          {rv.count ? <p className="flex items-center gap-2 text-sm text-muted"><Stars value={rv.average} size={18} /> {rv.average.toFixed(1)} out of 5 from {rv.count} verified {rv.count === 1 ? "buyer" : "buyers"}</p> : null}
        </div>
        <div className="mt-8 grid gap-10 md:grid-cols-[1.4fr_1fr]">
          {rv.count ? (
            <ul className="grid content-start gap-7">
              {rv.reviews.map((r) => (
                <li key={r.id} className="border-b border-line pb-6">
                  <Stars value={r.rating} />
                  {r.title ? <p className="mt-2 font-semibold">{r.title}</p> : null}
                  <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{r.body}</p>
                  <p className="mt-2 text-[13px] text-muted">{r.user.name?.split(" ")[0] ?? "Customer"} · verified buyer · {r.createdAt.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] text-muted">No reviews yet. Reviews come only from customers whose order of this piece has been delivered.</p>
          )}
          <div>
            {eligible ? (
              <ReviewForm productId={p.id} existing={mine ? { rating: mine.rating, title: mine.title, body: mine.body } : null} />
            ) : (
              <p className="rounded-[var(--radius-card)] bg-paper-2 p-5 text-[14px] leading-relaxed text-muted">
                Bought this piece? Once your order is delivered you can review it here{user ? "" : " after signing in"}.
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="mt-20">
          <h2 className="display display-tight text-2xl">More {p.category.name.toLowerCase()}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      ) : null}

      <RecentlyViewed exclude={p.slug} />
    </div>
  );
}
