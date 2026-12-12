import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { PaymentReminderEmail, CartReminderEmail } from "@/lib/email/templates";

// Run every hour from a scheduler (cron-job.org is free, or your host's cron) with:
//   GET /api/cron/reminders   Header: Authorization: Bearer <CRON_SECRET>
function authorized(req: Request) {
  const want = `Bearer ${process.env.CRON_SECRET ?? ""}`;
  const got = req.headers.get("authorization") ?? "";
  return process.env.CRON_SECRET && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function GET(req: Request) {
  if (!authorized(req)) return new NextResponse("Unauthorized", { status: 401 });
  const hour = 3600_000;
  const now = Date.now();
  let paymentReminders = 0;
  let cartReminders = 0;

  // 1. Orders created 1-48 h ago that were never paid: one reminder each.
  const unpaid = await db.order.findMany({
    where: { status: "PENDING_PAYMENT", reminderSentAt: null, createdAt: { lt: new Date(now - hour), gt: new Date(now - 48 * hour) } },
    include: { items: true, user: true },
    take: 50,
  });
  for (const o of unpaid) {
    await sendEmail(o.user.email, `Your ${o.number} is waiting for payment`, PaymentReminderEmail({ order: o }));
    await db.order.update({ where: { id: o.id }, data: { reminderSentAt: new Date() } });
    paymentReminders++;
  }

  // 2. Carts untouched for 24 h (and no reminder in the last 7 days): one gentle nudge.
  const stale = await db.user.findMany({
    where: {
      marketingOptIn: true,
      cartItems: { some: { updatedAt: { lt: new Date(now - 24 * hour) } }, none: { updatedAt: { gt: new Date(now - 24 * hour) } } },
      orders: { none: { createdAt: { gt: new Date(now - 7 * 24 * hour) } } },
    },
    include: { cartItems: { include: { product: true } } },
    take: 50,
  });
  for (const u of stale) {
    const key = `cart-reminder:${u.id}`;
    const recent = await db.rateLimit.findUnique({ where: { key } });
    if (recent && recent.resetAt > new Date()) continue;
    await sendEmail(u.email, "You left something in your cart", CartReminderEmail({ name: u.name ?? "there", items: u.cartItems.map((c) => ({ name: c.product.name, quantity: c.quantity })) }));
    await db.rateLimit.upsert({ where: { key }, update: { count: 1, resetAt: new Date(now + 7 * 24 * hour) }, create: { key, count: 1, resetAt: new Date(now + 7 * 24 * hour) } });
    cartReminders++;
  }

  // 3. Unpaid orders older than 72 h are cancelled so stock and coupons are not held forever.
  const expired = await db.order.updateMany({ where: { status: "PENDING_PAYMENT", createdAt: { lt: new Date(now - 72 * hour) } }, data: { status: "CANCELLED" } });
  // 4. Quotes past their validity expire.
  const quotes = await db.quote.updateMany({ where: { status: "QUOTED", expiresAt: { lt: new Date() } }, data: { status: "EXPIRED" } });

  return NextResponse.json({ paymentReminders, cartReminders, cancelled: expired.count, quotesExpired: quotes.count });
}
