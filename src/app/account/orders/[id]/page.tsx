import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireCustomer } from "@/lib/session";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { brand } from "@/lib/brand";
import { getSettings } from "@/lib/settings";
import { ResumePay, InvoiceLink, BuyAgain, CancelUnpaid, RequestCancel } from "./OrderClient";
import { OrderProgress } from "@/components/OrderProgress";

export const metadata: Metadata = { title: "Order", robots: { index: false } };
export const dynamic = "force-dynamic";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> }) {
  const user = await requireCustomer("/account");
  const { id } = await params;
  const { placed } = await searchParams;
  // userId in the query: you can only ever open your own orders.
  const order = await db.order.findFirst({ where: { id, userId: user.id }, include: { items: true } });
  if (!order) notFound();
  const settings = await getSettings();

  return (
    <div className="mx-auto max-w-[860px] px-[var(--gutter)] pb-20 pt-10">
      {placed && order.status !== "PENDING_PAYMENT" ? (
        <div className="no-print mb-8 rounded-[20px] bg-leaf-soft p-6">
          <p className="display display-tight text-2xl">Thank you. Your order is confirmed and in the studio queue.</p>
          <p className="mt-1 text-ink-2">The invoice is on its way to {user.email}. We email the tracking number on the day it ships.</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{order.paidAt ? (settings.gstin ? "Tax invoice" : "Invoice") : "Order"}</p>
          <h1 className="num text-2xl font-semibold tracking-tight">{order.number}</h1>
          <p className="mt-1 text-sm text-muted">Placed {fmt(order.createdAt)}{order.paidAt ? ` · Paid ${fmt(order.paidAt)}` : ""}</p>
        </div>
        <StatusPill status={order.status} />
      </div>

      <div className="no-print mt-6 rounded-[var(--radius-card)] border border-line bg-card px-3 py-5 sm:px-6">
        <OrderProgress o={{ status: order.status, createdAt: order.createdAt.toISOString(), paidAt: order.paidAt?.toISOString() ?? null, shippedAt: order.shippedAt?.toISOString() ?? null, deliveredAt: order.deliveredAt?.toISOString() ?? null }} />
      </div>

      <div className="no-print mt-4 flex flex-wrap items-center gap-2">
        {order.paidAt ? <InvoiceLink orderId={order.id} /> : null}
        {order.status !== "PENDING_PAYMENT" ? <BuyAgain orderId={order.id} /> : null}
      </div>

      {order.status === "PENDING_PAYMENT" ? (
        <div className="no-print mt-6 max-w-sm rounded-[var(--radius-card)] border border-line bg-card p-5">
          <p className="text-sm text-ink-2">This order is saved but not paid yet.</p>
          <div className="mt-3"><ResumePay orderId={order.id} total={rupees(order.totalPaise)} /></div>
          <div className="mt-3"><CancelUnpaid orderId={order.id} /></div>
        </div>
      ) : null}

      {order.trackingNumber ? (
        <p className="mt-6 rounded-[var(--radius-card)] border border-line bg-card p-4 text-sm">
          Shipped with <b>{order.courier ?? "courier"}</b>, tracking <b className="num">{order.trackingNumber}</b>
          {order.trackingUrl ? <> · <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-accent underline">Track</a></> : null}
        </p>
      ) : null}

      {order.status === "PAID" || order.status === "PRINTING" ? (
        <div className="no-print mt-6">
          {order.cancelRequestedAt ? <p className="text-sm text-ink-2">You asked to cancel on {fmt(order.cancelRequestedAt)}. We will email you shortly.</p> : <RequestCancel orderId={order.id} />}
        </div>
      ) : null}

      {order.refundedPaise ? <p className="mt-6 rounded-[var(--radius-card)] bg-paper-2 p-4 text-sm">{rupees(order.refundedPaise)} refunded to your original payment method. Banks take 5 to 7 working days to show it.</p> : null}

      <div className="mt-8 grid gap-6 rounded-[var(--radius-card)] border border-line bg-card p-6 sm:grid-cols-2">
        <div className="text-sm leading-relaxed">
          <p className="label mb-1">From</p>
          {brand.legalName}<br />{brand.city}<br />{brand.email}
          {settings.gstin ? <><br />GSTIN {settings.gstin}</> : null}
        </div>
        <div className="text-sm leading-relaxed">
          <p className="label mb-1">Ship to</p>
          {order.shipName} · {order.shipPhone}<br />
          {order.shipLine1}{order.shipLine2 ? `, ${order.shipLine2}` : ""}<br />
          {order.shipCity}, {order.shipState} {order.shipPincode}
        </div>
        <table className="w-full text-sm sm:col-span-2">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-medium">Item</th><th className="py-2 text-right font-medium">Qty</th><th className="py-2 text-right font-medium">Amount</th></tr></thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.id} className="border-b border-line align-top">
                <td className="py-3">{it.name}{it.variantLabel ? <span className="block text-muted">{it.variantLabel}</span> : null}{it.personalization ? <span className="block text-muted">“{it.personalization}”</span> : null}</td>
                <td className="num py-3 text-right">{it.quantity}</td>
                <td className="num py-3 text-right">{rupees(it.unitPaise * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="grid gap-1.5 text-sm sm:col-span-2 sm:ml-auto sm:w-72">
          <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="num">{rupees(order.subtotalPaise)}</dd></div>
          {order.discountPaise ? <div className="flex justify-between"><dt className="text-muted">Discount {order.couponCode}</dt><dd className="num">− {rupees(order.discountPaise)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="num">{order.shippingPaise ? rupees(order.shippingPaise) : "Free"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Service and payment</dt><dd className="num">{rupees(order.servicePaise)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total</dt><dd className="num">{rupees(order.totalPaise)}</dd></div>
          {order.taxIncludedPaise ? <p className="hint">Includes GST {rupees(order.taxIncludedPaise)}</p> : null}
          {order.razorpayPaymentId ? <p className="hint">Payment ref {order.razorpayPaymentId}</p> : null}
        </dl>
      </div>
    </div>
  );
}
