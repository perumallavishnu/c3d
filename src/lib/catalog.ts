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
