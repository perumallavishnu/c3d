"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Rail } from "@/components/Rail";
import { ProductArt } from "@/components/ProductArt";
import { rupees } from "@/lib/money";
import { RECENT_EVENT, getRecent, type RecentProduct } from "@/lib/recent";

/** "Recently viewed" row from this browser's history. Renders nothing for first-time visitors. */
export function RecentlyViewed({ exclude, className = "mt-20" }: { exclude?: string; className?: string }) {
  const [items, setItems] = useState<RecentProduct[]>([]);
  useEffect(() => {
    const sync = () => setItems(getRecent().products.filter((p) => p.slug !== exclude));
    sync();
    window.addEventListener(RECENT_EVENT, sync);
    return () => window.removeEventListener(RECENT_EVENT, sync);
  }, [exclude]);
  if (items.length === 0) return null;
  return (
    <section className={className} aria-labelledby="recent-h">
      <h2 id="recent-h" className="display display-tight text-2xl">Recently viewed</h2>
      <div className="mt-6">
        <Rail label="Recently viewed">
          {items.map((p) => (
            <Link key={p.slug} href={`/p/${p.slug}`} className="card group block">
              <span className="card-media relative block aspect-square overflow-hidden rounded-[var(--radius-card)] bg-paper-2">
                {p.image ? <Image src={p.image} alt="" fill sizes="(min-width:1024px) 25vw, 45vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /> : <ProductArt category={p.categorySlug} slug={p.slug} />}
              </span>
              <span className="card-title mt-3 block text-[15px] font-bold">{p.name}</span>
              <span className="num mt-1 block text-[14px]">{p.from ? <span className="mr-1 text-[11px] text-muted">from</span> : null}{rupees(p.price)}</span>
            </Link>
          ))}
        </Rail>
      </div>
    </section>
  );
}
