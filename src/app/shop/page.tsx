import type { Metadata } from "next";
import { db } from "@/lib/db";
import { productInclude } from "@/lib/catalog";
import { ShopGrid } from "@/components/ShopGrid";
import { brand } from "@/lib/brand";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop", description: `Every ${brand.name} design: name plates, keychains, photo lamps, idols, desk decor and home helpers.` };

export default async function Shop({ searchParams }: { searchParams: Promise<{ sort?: string; ready?: string }> }) {
  const query = await searchParams;
  const [products, categories] = await Promise.all([
    db.product.findMany({ where: { status: "ACTIVE", category: { visible: true } }, include: productInclude, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
    db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return <ShopGrid title="The whole studio" blurb="Everything is printed to order. Pieces marked ready to ship leave the next day." products={products} categories={categories} query={query} />;
}
