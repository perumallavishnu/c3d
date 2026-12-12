import type { Metadata } from "next";
import Link from "next/link";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr";
import { db } from "@/lib/db";
import { productInclude } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };
export const dynamic = "force-dynamic";

const SUGGESTIONS = ["Name plate", "Keychain", "Lamp", "Ganesha", "Planter", "Bookmark"];

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 60);
  const words = q.split(/\s+/).filter((w) => w.length > 1).slice(0, 5);
  const results = words.length
    ? await db.product.findMany({
        where: {
          status: "ACTIVE",
          category: { visible: true },
          AND: words.map((w) => ({
            OR: [
              { name: { contains: w, mode: "insensitive" as const } },
              { description: { contains: w, mode: "insensitive" as const } },
              { category: { name: { contains: w, mode: "insensitive" as const } } },
              { material: { contains: w, mode: "insensitive" as const } },
            ],
          })),
        },
        include: productInclude,
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        take: 48,
      })
    : [];

  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-12 md:pt-16">
      <h1 className="display text-[length:var(--t-xl)]">{q ? <>Results for <em>“{q}”</em></> : "Search the collection"}</h1>
      <form action="/search" role="search" className="mt-8 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">Search products</label>
        <input id="q" name="q" type="search" defaultValue={q} autoFocus={!q} className="input" placeholder="Try “name plate” or “lamp”" />
        <button className="btn btn-ink" aria-label="Search"><MagnifyingGlass size={18} aria-hidden="true" /></button>
      </form>
      {q ? (
        <p className="num mt-9 border-t border-ink pt-3 text-sm font-semibold">{results.length} {results.length === 1 ? "design" : "designs"}</p>
      ) : null}
      {results.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {results.map((p, i) => (
            <ProductCard key={p.id} p={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          {q ? <p className="text-[16px] text-ink-2">Nothing matches that yet. We can make it to order: <Link href="/custom" className="link">request a custom piece</Link>.</p> : null}
          <p className="eyebrow mt-8">Popular searches</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <li key={s}><Link href={`/search?q=${encodeURIComponent(s)}`} className="chip">{s}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
