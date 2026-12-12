import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { productInclude } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = { title: "Your wishlist", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Wishlist() {
  const user = await requireUser("/wishlist");
  const items = await db.wishlistItem.findMany({
    where: { userId: user.id, product: { status: "ACTIVE" } },
    orderBy: { createdAt: "desc" },
    include: { product: { include: productInclude } },
  });
  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-12 md:pt-16">
      <p className="eyebrow">Your account</p>
      <h1 className="display mt-3 text-[length:var(--t-xl)]">Wishlist</h1>
      {items.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {items.map((w) => (
            <ProductCard key={w.productId} p={w.product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 max-w-lg">
          <p className="text-[16px] text-ink-2">Nothing saved yet. Tap “Save to wishlist” on any piece to keep it here for later.</p>
          <Link href="/shop" className="btn btn-ink mt-6">Browse the collection</Link>
        </div>
      )}
    </div>
  );
}
