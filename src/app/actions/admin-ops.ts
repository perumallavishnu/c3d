"use server";

// Money and account actions for the admin. Each starts with assertAdmin() (role read from the
// database on every call) and writes a line to the admin activity log.

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/session";
import { logAdmin } from "@/lib/security";
import { toPaise, rupees } from "@/lib/money";
import { fetchOrderPayments, razorpayConfigured, refundPayment } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";
import { sendEmail } from "@/lib/email/send";
import { OrderCancelledEmail, RefundEmail } from "@/lib/email/templates";
import type { AdminState } from "@/app/actions/admin";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const REFUNDABLE = ["PAID", "PRINTING", "SHIPPED", "DELIVERED"] as const;

/** Refund part or all of an order through Razorpay. A full refund moves the order to Refunded. */
export async function refundOrder(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  const id = str(form, "id");
  const order = await db.order.findUnique({ where: { id }, include: { items: true, user: true } });
  if (!order) return { error: "Order not found." };
  if (!(REFUNDABLE as readonly string[]).includes(order.status)) return { error: "Only paid orders can be refunded." };
  if (!order.razorpayPaymentId) return { error: "This order has no payment to refund." };

  const left = order.totalPaise - order.refundedPaise;
  const typed = str(form, "amount");
  const amount = typed ? (toPaise(typed) ?? NaN) : left;
  if (!Number.isFinite(amount) || amount < 100) return { error: "Enter at least ₹1." };
  if (amount > left) return { error: `You can refund at most ${rupees(left)}.` };
  const reason = str(form, "reason").slice(0, 200);
  if (str(form, "confirm") !== "REFUND") return { error: "Type REFUND in the box to confirm." };

  const devPayment = order.razorpayPaymentId.startsWith("pay_DEV");
  let refundId: string | null = null;
  let status = "manual";
  if (!devPayment) {
    if (!razorpayConfigured()) return { error: "Razorpay keys are not set, so the refund cannot be sent." };
    try {
      const r = await refundPayment(order.razorpayPaymentId, amount, { order: order.number, reason });
      refundId = r.id;
      status = r.status;
    } catch (e) {
      await logAdmin(admin.email, "refund.failed", order.number, (e as Error).message);
      return { error: `Razorpay refused the refund: ${(e as Error).message}` };
    }
  }

  const full = amount === left;
  const updated = await db.order.update({
    where: { id },
    data: {
      refundedPaise: { increment: amount },
      ...(full ? { status: "REFUNDED", cancelRequestedAt: null } : {}),
      ...(reason ? { notes: reason } : {}),
      refunds: { create: { amountPaise: amount, reason: reason || null, razorpayRefundId: refundId, status, byEmail: admin.email } },
      events: { create: { type: full ? "refunded" : "partial refund", detail: `${rupees(amount)} by ${admin.email}${refundId ? ` (${refundId})` : ""}` } },
    },
    include: { items: true, user: true },
  });
  await logAdmin(admin.email, "refund", order.number, `${rupees(amount)}${full ? " full" : " partial"}${reason ? `: ${reason}` : ""}`);
  await sendEmail(updated.user.email, full ? `Order ${updated.number} refunded` : `Refund for order ${updated.number}`, full ? OrderCancelledEmail({ order: updated, refunded: true }) : RefundEmail({ order: updated, amountPaise: amount }));
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/payments");
  return { ok: `${rupees(amount)} refunded${devPayment ? " (test payment, nothing sent to Razorpay)" : ""}.` };
}

/** Asks Razorpay about an unpaid order and marks it paid if a captured payment exists. */
export async function syncPayment(orderId: string): Promise<AdminState> {
  const admin = await assertAdmin();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "Order not found." };
  if (order.status !== "PENDING_PAYMENT") return { ok: "Already settled." };
  if (!order.razorpayOrderId || !razorpayConfigured()) return { error: "No Razorpay order to check." };
  try {
    const pays = await fetchOrderPayments(order.razorpayOrderId);
    const paid = pays.find((p) => p.status === "captured" && p.amount === order.totalPaise && p.currency === "INR");
    await logAdmin(admin.email, "payment.check", order.number, paid ? `found ${paid.id}` : `${pays.length} attempt(s), none captured`);
    if (!paid) return { ok: pays.length ? `Razorpay shows ${pays.length} attempt(s), none completed.` : "No payment attempts on Razorpay." };
    await markOrderPaid(order.id, paid.id, paid.amount);
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/payments");
    return { ok: "Payment found and the order is now paid." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** Customer asked to cancel: decline keeps the order going (refunds go through refundOrder). */
export async function declineCancel(orderId: string): Promise<void> {
  const admin = await assertAdmin();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order?.cancelRequestedAt) return;
  await db.order.update({ where: { id: orderId }, data: { cancelRequestedAt: null, events: { create: { type: "cancel declined", detail: `by ${admin.email}` } } } });
  await logAdmin(admin.email, "cancel.decline", order.number);
  revalidatePath(`/admin/orders/${orderId}`);
}

export async function cancelUnpaid(orderId: string): Promise<void> {
  const admin = await assertAdmin();
  const res = await db.order.updateMany({ where: { id: orderId, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED" } });
  if (res.count) {
    const o = await db.order.update({ where: { id: orderId }, data: { events: { create: { type: "cancelled", detail: `unpaid, by ${admin.email}` } } } });
    await logAdmin(admin.email, "order.cancel", o.number, "unpaid");
  }
  revalidatePath("/admin/payments");
  revalidatePath(`/admin/orders/${orderId}`);
}

/** Blocked customers cannot sign in, check out or send forms. Admin accounts cannot be blocked here. */
export async function setBlocked(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  const id = str(form, "id");
  const block = str(form, "block") === "1";
  const user = await db.user.findUnique({ where: { id } });
  if (!user) return { error: "Customer not found." };
  if (user.role === "ADMIN") return { error: "Admin accounts cannot be blocked from here." };
  const reason = str(form, "reason").slice(0, 200);
  if (block && !reason) return { error: "Write a short reason, for your own records." };
  await db.user.update({ where: { id }, data: block ? { blockedAt: new Date(), blockReason: reason } : { blockedAt: null, blockReason: null } });
  await logAdmin(admin.email, block ? "customer.block" : "customer.unblock", user.email, reason || null);
  revalidatePath(`/admin/customers/${id}`);
  revalidatePath("/admin/customers");
  return { ok: block ? "Customer blocked." : "Customer unblocked." };
}
