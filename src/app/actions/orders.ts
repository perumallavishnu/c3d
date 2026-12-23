"use server";

// Customer-side order actions. Every lookup includes userId, so nobody can touch another person's order.

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, verifyHuman } from "@/lib/security";
import { sendEmail } from "@/lib/email/send";
import { AdminCancelRequestEmail } from "@/lib/email/templates";

type Res = { ok: boolean; error?: string; message?: string };
const adminInbox = () => (process.env.ADMIN_EMAILS ?? "").split(",")[0]?.trim();

/** Unpaid orders can be cancelled straight away: no money was taken. */
export async function cancelMyUnpaidOrder(orderId: string): Promise<Res> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sign in again." };
  const res = await db.order.updateMany({ where: { id: orderId, userId: user.id, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED" } });
  if (!res.count) return { ok: false, error: "This order can no longer be cancelled here." };
  await db.orderEvent.create({ data: { orderId, type: "cancelled", detail: "by customer, unpaid" } });
  revalidatePath(`/account/orders/${orderId}`);
  revalidatePath("/account");
  return { ok: true };
}

/** Paid orders: the customer asks, the studio decides (it may already be printed). */
export async function requestCancel(orderId: string, reason: string): Promise<Res> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sign in again." };
  if (!(await rateLimit(`cancelreq:${user.id}`, 5, 3600))) return { ok: false, error: "Too many requests. Message us instead." };
  const why = String(reason ?? "").trim().slice(0, 300);
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id, status: { in: ["PAID", "PRINTING"] } }, include: { items: true, user: true } });
  if (!order) return { ok: false, error: "This order has shipped or is closed. Message us and we will help." };
  if (order.cancelRequestedAt) return { ok: true, message: "We already have your request." };
  await db.order.update({ where: { id: order.id }, data: { cancelRequestedAt: new Date(), cancelReason: why || null, events: { create: { type: "cancel requested", detail: why || undefined } } } });
  const admin = adminInbox();
  if (admin) await sendEmail(admin, `Cancel request: ${order.number}`, AdminCancelRequestEmail({ order, reason: why }));
  revalidatePath(`/account/orders/${orderId}`);
  return { ok: true, message: "Request sent. We reply within a day; if it has not been printed yet, you get a full refund." };
}

/** Puts the items of a past order back in the cart (current prices; items no longer sold are skipped). */
export async function buyAgain(orderId: string): Promise<Res> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sign in again." };
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id }, include: { items: true } });
  if (!order) return { ok: false, error: "Order not found." };
  let added = 0;
  for (const it of order.items) {
    if (!it.productId) continue;
    const product = await db.product.findFirst({ where: { id: it.productId, status: "ACTIVE" }, include: { variants: { where: { active: true } } } });
    if (!product) continue;
    if (it.variantId && !product.variants.some((v) => v.id === it.variantId)) continue;
    const same = await db.cartItem.findFirst({ where: { userId: user.id, productId: it.productId, variantId: it.variantId, personalization: it.personalization } });
    if (same) await db.cartItem.update({ where: { id: same.id }, data: { quantity: Math.min(50, same.quantity + it.quantity), selected: true } });
    else await db.cartItem.create({ data: { userId: user.id, productId: it.productId, variantId: it.variantId, quantity: it.quantity, personalization: it.personalization } });
    added++;
  }
  revalidatePath("/cart");
  return added ? { ok: true } : { ok: false, error: "These items are no longer sold." };
}

export type TrackState = { error?: string; order?: { number: string; status: string; createdAt: string; paidAt: string | null; shippedAt: string | null; deliveredAt: string | null; courier: string | null; trackingNumber: string | null; trackingUrl: string | null; city: string; items: number } };

const trackSchema = z.object({
  number: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{6,24}$/, "Check the order number."),
  phone: z.string().transform((p) => p.replace(/\D/g, "").slice(-10)).pipe(z.string().length(10, "Enter the 10-digit phone number used for the order.")),
});

/** Order status without signing in: needs both the order number and the delivery phone number. */
export async function trackOrder(_: TrackState, form: FormData): Promise<TrackState> {
  if (!(await verifyHuman(String(form.get("cf-turnstile-response") ?? "")))) return { error: "Please complete the check and try again." };
  if (!(await rateLimit(`track:${await clientIp()}`, 12, 3600))) return { error: "Too many tries. Please try again in an hour." };
  const p = trackSchema.safeParse({ number: String(form.get("number") ?? ""), phone: String(form.get("phone") ?? "") });
  if (!p.success) return { error: p.error.issues[0]?.message };
  const o = await db.order.findUnique({ where: { number: p.data.number }, include: { items: { select: { quantity: true } } } });
  // Same message for "no such order" and "wrong phone", so the form cannot be used to guess order numbers.
  if (!o || o.shipPhone.replace(/\D/g, "").slice(-10) !== p.data.phone) return { error: "We could not find an order with that number and phone." };
  const iso = (d: Date | null) => (d ? d.toISOString() : null);
  return {
    order: {
      number: o.number, status: o.status, createdAt: o.createdAt.toISOString(), paidAt: iso(o.paidAt), shippedAt: iso(o.shippedAt), deliveredAt: iso(o.deliveredAt),
      courier: o.courier, trackingNumber: o.trackingNumber, trackingUrl: o.trackingUrl, city: o.shipCity, items: o.items.reduce((s, i) => s + i.quantity, 0),
    },
  };
}
