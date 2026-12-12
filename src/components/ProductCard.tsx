import Link from "next/link";
import Image from "next/image";
import { ProductArt } from "@/components/ProductArt";
import { rupees } from "@/lib/money";
import { fromPrice, type CatalogProduct } from "@/lib/catalog";

export function ProductCard({ p, priority = false, level = 3 }: { p: CatalogProduct; priority?: boolean; level?: 2 | 3 }) {
  const price = fromPrice(p);
  const inStock = p.variants.length ? p.variants.some((v) => v.stock > 0) : p.stock > 0;
  const Title = level === 2 ? "h2" : "h3";
  return (
    <Link href={`/p/${p.slug}`} className="card group block rounded-[var(--radius-card)]">
      <div className="card-media relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
        {p.images[0] ? (
          <Image src={p.images[0]} alt={p.name} fill sizes="(min-width: 1024px) 25vw, 50vw" priority={priority} className="object-cover" />
        ) : (
          <ProductArt category={p.category.slug} slug={p.slug} />
        )}
        {inStock ? <span className="absolute left-3 top-3 rounded-[2px] bg-ink px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-paper">Ready to ship</span> : null}
      </div>
      <div className="mt-3 sm:flex sm:items-start sm:justify-between sm:gap-3">
        <Title className="text-[15px] font-medium leading-snug">
          <span className="card-title">{p.name}</span>
        </Title>
        <p className="num mt-1 shrink-0 text-[15px] font-semibold sm:mt-0">
          {p.variants.length > 1 ? <span className="mr-1 text-xs font-medium text-ink-2">from</span> : null}
          {rupees(price)}
        </p>
      </div>
      <p className="mt-1 text-[13px] text-muted">
        {`${inStock ? "Ships in 1 day" : `Made in ${p.leadDays} days`}${p.personalizable ? `, with your ${(p.personalizationLabel ?? "text").toLowerCase()}` : ""}`}
      </p>
    </Link>
  );
}
