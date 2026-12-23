import "server-only";
import { db } from "@/lib/db";

const live = () => {
  const now = new Date();
  return { AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] };
};

export const productInclude = { category: true, variants: { where: { active: true }, orderBy: { sortOrder: "asc" as const } } };

export async function activeBanners() {
  return db.banner.findMany({ where: { active: true, ...live() }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 3 });
}

export async function homeSections() {
  const sections = await db.section.findMany({
    where: { visible: true, ...live() },
    orderBy: { sortOrder: "asc" },
    include: { category: true, products: { orderBy: { sortOrder: "asc" }, include: { product: { include: productInclude } } } },
  });
  return Promise.all(
    sections.map(async (s) => {
      const products =
        s.kind === "CATEGORY" && s.categoryId
          ? await db.product.findMany({ where: { status: "ACTIVE", categoryId: s.categoryId }, include: productInclude, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 8 })
          : s.products.map((sp) => sp.product).filter((p) => p.status === "ACTIVE");
      return { ...s, items: products };
    }),
  ).then((list) => list.filter((s) => s.items.length > 0));
}

export async function visibleCategories() {
  return db.category.findMany({ where: { visible: true }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } } });
}

export type CatalogProduct = Awaited<ReturnType<typeof homeSections>>[number]["items"][number];

/** Lowest price a shopper will see, considering variants. */
export function fromPrice(p: { pricePaise: number; variants: { pricePaise: number }[] }) {
  return p.variants.length ? Math.min(...p.variants.map((v) => v.pricePaise)) : p.pricePaise;
}

const PAID = ["PAID", "PRINTING", "SHIPPED", "DELIVERED"] as const;

/** Best sellers of the last 30 days by units, topped up with featured pieces while sales are few. */
export async function trendingProducts(take = 8) {
  const since = new Date(Date.now() - 30 * 864e5);
  const sold = await db.orderItem.groupBy({
    by: ["productId"],
    where: { productId: { not: null }, order: { status: { in: [...PAID] }, createdAt: { gte: since } } },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take,
  });
  const ids = sold.map((s) => s.productId!).filter(Boolean);
  const hot = ids.length ? await db.product.findMany({ where: { id: { in: ids }, status: "ACTIVE" }, include: productInclude }) : [];
  hot.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  if (hot.length >= take) return hot;
  const fill = await db.product.findMany({
    where: { status: "ACTIVE", id: { notIn: hot.map((p) => p.id) }, category: { visible: true } },
    include: productInclude,
    orderBy: [{ featured: "desc" }, { comparePaise: { sort: "desc", nulls: "last" } }, { createdAt: "asc" }],
    take: take - hot.length,
  });
  return [...hot, ...fill];
}

export function newArrivals(take = 8) {
  return db.product.findMany({ where: { status: "ACTIVE", category: { visible: true } }, include: productInclude, orderBy: { createdAt: "desc" }, take });
}

export function giftProducts(take?: number) {
  return db.product.findMany({ where: { status: "ACTIVE", gift: true, category: { visible: true } }, include: productInclude, orderBy: [{ featured: "desc" }, { createdAt: "asc" }], take });
}
