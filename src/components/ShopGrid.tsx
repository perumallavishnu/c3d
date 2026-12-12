import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CustomTile } from "@/components/CustomTile";
import type { CatalogProduct } from "@/lib/catalog";
import { SORTS, applyShopQuery, type ShopQuery } from "@/lib/shop-sort";

export function ShopGrid({ title, blurb, products: all, categories, active, query = {} }: { title: string; blurb?: string | null; products: CatalogProduct[]; categories: { slug: string; name: string }[]; active?: string; query?: ShopQuery }) {
  const { list: products, sort, ready } = applyShopQuery(all, query);
  const base = active ? `/shop/${active}` : "/shop";
  const href = (s: string, r: boolean) => {
    const p = new URLSearchParams();
    if (s !== "featured") p.set("sort", s);
    if (r) p.set("ready", "1");
    const qs = p.toString();
    return qs ? `${base}?${qs}` : base;
  };
  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-10 md:pt-14">
      <h1 className="display text-[length:var(--t-xl)]" data-split="lines" data-intro>{title}</h1>
      {blurb ? <p className="mt-4 max-w-[56ch] text-[17px] text-ink-2">{blurb}</p> : null}
      <nav className="-mx-[var(--gutter)] mt-7 flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 md:flex-wrap" aria-label="Categories">
        <Link href="/shop" aria-current={!active ? "page" : undefined} className="chip shrink-0">
          All
        </Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/shop/${c.slug}`} aria-current={active === c.slug ? "page" : undefined} className="chip shrink-0">
            {c.name}
          </Link>
        ))}
      </nav>
      <div className="mt-9 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-ink pt-3">
        <h2 className="num text-sm font-semibold">
          {products.length} {products.length === 1 ? "design" : "designs"}
        </h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px]">
          <Link href={href(sort, !ready)} aria-pressed={ready} className={`inline-flex min-h-11 items-center gap-2 font-medium ${ready ? "text-ink" : "text-muted hover:text-ink"}`}>
            <span aria-hidden="true" className={`grid size-4 place-items-center border ${ready ? "border-accent bg-accent text-white" : "border-ink/40"}`}>{ready ? "✓" : ""}</span>
            Ready to ship
          </Link>
          <nav aria-label="Sort" className="flex flex-wrap items-center gap-x-4">
            <span className="text-muted">Sort:</span>
            {SORTS.map(([k, label]) => (
              <Link key={k} href={href(k, ready)} aria-current={sort === k ? "true" : undefined} className={`inline-flex min-h-11 items-center ${sort === k ? "font-semibold text-ink underline decoration-gold underline-offset-4" : "text-muted hover:text-ink"}`}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      {products.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {products.map((p, i) => (
            <ProductCard key={p.id} p={p} priority={i < 4} />
          ))}
          {products.length < 4 && !ready ? <CustomTile span={2} /> : null}
        </div>
      ) : (
        <div className="mt-8 rounded-[var(--radius-card)] border border-dashed border-ink/30 p-10 text-center">
          <p className="font-semibold">{ready ? "Nothing ready to ship right now." : "Nothing here yet."}</p>
          <p className="mt-1 text-sm text-ink-2">New designs are added every week. Have an idea? <Link href="/custom" className="link">Send us a file or a sketch</Link>.</p>
        </div>
      )}
    </div>
  );
}
