import "server-only";
import { db } from "@/lib/db";

/** Has this user received this product in a delivered order? (verified buyer) */
export async function canReview(userId: string, productId: string) {
  const delivered = await db.orderItem.findFirst({ where: { productId, order: { userId, status: "DELIVERED" } }, select: { id: true } });
  return Boolean(delivered);
}

/** Visible reviews and the average, for the product page and its structured data. */
export async function productReviews(productId: string) {
  const reviews = await db.review.findMany({
    where: { productId, hidden: false },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: { select: { name: true } } },
  });
  const count = reviews.length;
  const average = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  return { reviews, count, average };
}
