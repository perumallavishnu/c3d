import { fromPrice, type CatalogProduct } from "@/lib/catalog";

export const SORTS = [
  ["featured", "Featured"],
  ["new", "Newest"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
] as const;
export type SortKey = (typeof SORTS)[number][0];

export type ShopQuery = { sort?: string; ready?: string };

/** Sort and filter in memory: the catalogue is small, and prices depend on variants. */
export function applyShopQuery(products: CatalogProduct[], q: ShopQuery) {
  const sort = (SORTS.some(([k]) => k === q.sort) ? q.sort : "featured") as SortKey;
  const ready = q.ready === "1";
  let list = ready ? products.filter((p) => p.stock > 0 || p.variants.some((v) => v.stock > 0)) : [...products];
  if (sort === "new") list = list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  if (sort === "price-asc") list = list.sort((a, b) => fromPrice(a) - fromPrice(b));
  if (sort === "price-desc") list = list.sort((a, b) => fromPrice(b) - fromPrice(a));
  return { list, sort, ready };
}
