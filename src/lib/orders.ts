import "server-only";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { OrderPlacedEmail, AdminNewOrderEmail } from "@/lib/email/templates";

const adminInbox = () => (process.env.ADMIN_EMAILS ?? "").split(",")[0]?.trim();

/**
 * Marks an order paid exactly once. Safe to call from both the browser callback and the webhook:
 * the status condition in updateMany means only the first caller wins.
 */
export async function markOrderPaid(orderId: string, paymentId: string, amountPaise: number) {
  const won = await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order) throw new Error("Order not found");
    if (order.totalPaise !== amountPaise) throw new Error("Amount mismatch");

    const res = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING_PAYMENT" },
      data: { status: "PAID", paidAt: new Date(), razorpayPaymentId: paymentId },
    });
    if (res.count === 0) return false; // already handled

    for (const it of order.items) {
      if (it.variantId) {
        const v = await tx.productVariant.findUnique({ where: { id: it.variantId } });
        if (v && v.stock > 0) await tx.productVariant.update({ where: { id: v.id }, data: { stock: { decrement: Math.min(v.stock, it.quantity) } } });
      } else if (it.productId) {
        const p = await tx.product.findUnique({ where: { id: it.productId } });
        if (p && p.stock > 0) await tx.product.update({ where: { id: p.id }, data: { stock: { decrement: Math.min(p.stock, it.quantity) } } });
      }
    }
    if (order.couponCode) await tx.coupon.update({ where: { code: order.couponCode }, data: { usedCount: { increment: 1 } } }).catch(() => null);
    if (order.quoteId) await tx.quote.update({ where: { id: order.quoteId }, data: { status: "ACCEPTED" } });
    // Remove what was bought from the cart; leave unselected items for later.
    for (const it of order.items) {
      if (it.productId) await tx.cartItem.deleteMany({ where: { userId: order.userId, productId: it.productId, variantId: it.variantId } });
    }
    await tx.orderEvent.create({ data: { orderId, type: "paid", detail: paymentId } });
    return true;
  });

  if (won) {
    const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true, user: true } });
    await sendEmail(order.user.email, `Order ${order.number} confirmed. Your invoice is inside`, OrderPlacedEmail({ order }));
    const admin = adminInbox();
    if (admin) await sendEmail(admin, `New order ${order.number}`, AdminNewOrderEmail({ order }));
  }
  return won;
}
