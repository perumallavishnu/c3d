import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { brand } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([
    db.category.findMany({ where: { visible: true }, select: { slug: true } }),
    db.product.findMany({ where: { status: "ACTIVE" }, select: { slug: true, updatedAt: true } }),
  ]);
  const base = brand.siteUrl;
  const pages = ["/", "/shop", "/gifts", "/track", "/custom", "/about", "/help", "/contact", "/legal/shipping", "/legal/refunds", "/legal/terms", "/legal/privacy"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...categories.map((c) => ({ url: `${base}/shop/${c.slug}` })),
    ...products.map((p) => ({ url: `${base}/p/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
