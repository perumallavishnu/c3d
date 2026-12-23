import { NextResponse } from "next/server";
import { searchProducts } from "@/lib/search";
import { fromPrice } from "@/lib/catalog";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// Live results for the header search: a few products and matching categories, small JSON.
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ products: [], categories: [] });
  const [products, categories] = await Promise.all([
    searchProducts(q, 6),
    db.category.findMany({ where: { visible: true, name: { contains: q, mode: "insensitive" } }, select: { name: true, slug: true }, take: 3 }),
  ]);
  return NextResponse.json(
    {
      products: products.map((p) => ({
        name: p.name,
        slug: p.slug,
        category: p.category.name,
        categorySlug: p.category.slug,
        image: p.images[0] ?? null,
        price: fromPrice(p),
        from: p.variants.length > 1,
      })),
      categories,
    },
    { headers: { "Cache-Control": "public, max-age=30" } },
  );
}
