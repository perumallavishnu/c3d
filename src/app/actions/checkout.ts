"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { requireCustomer, getUser } from "@/lib/session";
import { priceCart, totalsFor } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { rateLimit } from "@/lib/ratelimit";
import { orderNumber } from "@/lib/ids";
import { createRazorpayOrder, fetchPayment, publicKeyId, razorpayConfigured, verifyCheckoutSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";

export type PayInit =
  | { ok: true; orderId: string; razorpayOrderId: string | null; amount: number; keyId: string; name: string; email: string; phone: string; devMode: boolean }
  | { ok: false; error: string };

const devPayments = () => process.env.NODE_ENV !== "production" && !razorpayConfigured();

async function attachRazorpay(orderId: string): Promise<PayInit> {
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { user: true } });
  let rzpId = order.razorpayOrderId;
  if (!devPayments() && !rzpId) {
    const rzp = await createRazorpayOrder(order.totalPaise, order.number, { orderId: order.id });
    rzpId = rzp.id;
    await db.order.update({ where: { id: order.id }, data: { razorpayOrderId: rzpId } });
  }
  return {
    ok: true,
    orderId: order.id,
    razorpayOrderId: rzpId,
    amount: order.totalPaise,
    keyId: publicKeyId(),
    name: order.user.name ?? "",
    email: order.user.email,
    phone: order.user.phone ?? "",
    devMode: devPayments(),
  };
}

/** Builds the order from the cart with server prices, then opens a Razorpay order for that exact amount. */
export async function startCheckout(input: { addressId: string; couponCode: string | null }): Promise<PayInit> {
  const user = await requireCustomer("/checkout");
  if (!(await rateLimit(`checkout:${user.id}`, 10, 600))) return { ok: false, error: "Too many attempts. Wait a few minutes." };
  const parsed = z.object({ addressId: z.string().cuid(), couponCode: z.string().trim().max(30).nullable() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Choose a delivery address." };

  const address = await db.address.findFirst({ where: { id: parsed.data.addressId, userId: user.id } });
  if (!address) return { ok: false, error: "Choose a delivery address." };

  const { payable, lines, totals } = await priceCart(user.id, parsed.data.couponCode);
  if (lines.some((l) => l.selected && l.problem)) return { ok: false, error: "Some items in your cart need attention." };
  if (payable.length === 0) return { ok: false, error: "Select at least one item." };
  if (parsed.data.couponCode && totals.couponError) return { ok: false, error: totals.couponError };
  if (totals.totalPaise < 100) return { ok: false, error: "Order total is too low." };

  const order = await db.order.create({
    data: {
      number: orderNumber(),
      userId: user.id,
      subtotalPaise: totals.subtotalPaise,
      discountPaise: totals.discountPaise,
      shippingPaise: totals.shippingPaise,
      servicePaise: totals.servicePaise,
      totalPaise: totals.totalPaise,
      taxIncludedPaise: totals.taxIncludedPaise,
      couponCode: totals.couponCode,
      shipName: address.fullName,
      shipPhone: address.phone,
      shipLine1: address.line1,
      shipLine2: address.line2,
      shipCity: address.city,
      shipState: address.state,
      shipPincode: address.pincode,
      items: {
        create: payable.map((l) => ({
          productId: l.productId,
          variantId: l.variantId,
          name: l.name,
          variantLabel: l.variantLabel,
          unitPaise: l.unitPaise,
          quantity: l.quantity,
          personalization: l.personalization,
        })),
      },
      events: { create: { type: "created" } },
    },
  });

  try {
    return await attachRazorpay(order.id);
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Payment service is not responding. Your order is saved; try again from My orders." };
  }
}

/** Pay for an order that is still pending (from the account page or a reminder email). */
export async function resumePayment(orderId: string): Promise<PayInit> {
  const user = await requireCustomer("/account");
  const order = await db.order.findFirst({ where: { id: orderId, userId: user.id, status: "PENDING_PAYMENT" } });
  if (!order) return { ok: false, error: "This order can no longer be paid." };
  return attachRazorpay(order.id);
}

/**
 * Called by the browser after Razorpay's popup succeeds. We never trust the browser:
 * 1. the order must belong to this user, 2. the HMAC signature must match our secret,
 * 3. Razorpay's own API must confirm the payment is captured for the exact amount.
 */
export async function confirmPayment(input: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sign in again." };
  const p = z.object({ orderId: z.string().cuid(), razorpayOrderId: z.string().max(40), razorpayPaymentId: z.string().max(40), razorpaySignature: z.string().max(128) }).safeParse(input);
  if (!p.success) return { ok: false, error: "Invalid payment response." };

  const order = await db.order.findFirst({ where: { id: p.data.orderId, userId: user.id } });
  if (!order || order.razorpayOrderId !== p.data.razorpayOrderId) return { ok: false, error: "Order mismatch." };
  if (order.status !== "PENDING_PAYMENT") return { ok: true };
  if (!verifyCheckoutSignature(p.data.razorpayOrderId, p.data.razorpayPaymentId, p.data.razorpaySignature)) return { ok: false, error: "Payment could not be verified." };

  const pay = await fetchPayment(p.data.razorpayPaymentId);
  if (pay.order_id !== order.razorpayOrderId || pay.amount !== order.totalPaise || pay.currency !== "INR") return { ok: false, error: "Payment amount mismatch." };
  if (pay.status !== "captured" && pay.status !== "authorized") return { ok: false, error: "Payment is not complete yet. If money was debited, it will update in a few minutes." };
  await markOrderPaid(order.id, pay.id, pay.amount);
  return { ok: true };
}

/** LOCAL DEVELOPMENT ONLY: pretend Razorpay succeeded so the full flow can be tested without keys. */
export async function devSimulatePayment(orderId: string) {
  if (!devPayments()) return { ok: false, error: "Disabled" };
  const user = await getUser();
  const order = user && (await db.order.findFirst({ where: { id: orderId, userId: user.id } }));
  if (!order) return { ok: false, error: "Not found" };
  await markOrderPaid(order.id, `pay_DEV${Date.now()}`, order.totalPaise);
  return { ok: true };
}

/** Turn an accepted quote into an order with server-side totals. */
export async function startQuoteCheckout(input: { quoteId: string; addressId: string }): Promise<PayInit> {
  const user = await requireCustomer("/account");
  const p = z.object({ quoteId: z.string().cuid(), addressId: z.string().cuid() }).safeParse(input);
  if (!p.success) return { ok: false, error: "Choose a delivery address." };
  const quote = await db.quote.findFirst({ where: { id: p.data.quoteId, userId: user.id, status: "QUOTED" }, include: { order: true } });
  if (!quote || !quote.quotedPaise) return { ok: false, error: "This quote is not open for payment." };
  if (quote.expiresAt && quote.expiresAt < new Date()) return { ok: false, error: "This quote has expired. Ask us for a fresh one." };
  if (quote.order) return quote.order.status === "PENDING_PAYMENT" ? attachRazorpay(quote.order.id) : { ok: false, error: "Already paid." };
  const address = await db.address.findFirst({ where: { id: p.data.addressId, userId: user.id } });
  if (!address) return { ok: false, error: "Choose a delivery address." };

  const settings = await getSettings();
  const t = totalsFor(quote.quotedPaise, 0, settings, null, null);
  const order = await db.order.create({
    data: {
      number: orderNumber(),
      userId: user.id,
      quoteId: quote.id,
      subtotalPaise: t.subtotalPaise,
      shippingPaise: t.shippingPaise,
      servicePaise: t.servicePaise,
      totalPaise: t.totalPaise,
      taxIncludedPaise: t.taxIncludedPaise,
      shipName: address.fullName,
      shipPhone: address.phone,
      shipLine1: address.line1,
      shipLine2: address.line2,
      shipCity: address.city,
      shipState: address.state,
      shipPincode: address.pincode,
      items: { create: { name: `Custom print: ${quote.fileName}`, variantLabel: `${quote.material}, ${quote.color}, ${quote.quantity} pc`, unitPaise: quote.quotedPaise, quantity: 1 } },
      events: { create: { type: "created", detail: `from quote ${quote.number}` } },
    },
  });
  return attachRazorpay(order.id);
}
