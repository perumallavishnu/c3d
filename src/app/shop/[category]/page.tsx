import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { productInclude } from "@/lib/catalog";
import { ShopGrid } from "@/components/ShopGrid";
import { brand } from "@/lib/brand";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = await db.category.findUnique({ where: { slug: (await params).category } });
  return c ? { title: c.name, description: `${c.name} from ${brand.name}: ${c.blurb ?? "custom designs"} 3D printed to order in ${brand.city}, shipped across India.` } : {};
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<{ sort?: string; ready?: string }> }) {
  const query = await searchParams;
  const slug = (await params).category;
  const category = await db.category.findFirst({ where: { slug, visible: true } });
  if (!category) notFound();
  const [products, categories] = await Promise.all([
    db.product.findMany({ where: { status: "ACTIVE", categoryId: category.id }, include: productInclude, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] }),
    db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return <ShopGrid title={category.name} blurb={category.blurb} products={products} categories={categories} active={slug} query={query} />;
}
