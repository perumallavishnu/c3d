import "server-only";
import { db } from "@/lib/db";
import { productInclude } from "@/lib/catalog";

/** Words of at least 2 letters, at most 5, each must match the name, description, category or material. */
export function searchWords(q: string) {
  return q.trim().slice(0, 60).split(/\s+/).filter((w) => w.length > 1).slice(0, 5);
}

export function searchProducts(q: string, take = 48) {
  const words = searchWords(q);
  if (!words.length) return Promise.resolve([]);
  return db.product.findMany({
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
    take,
  });
}
