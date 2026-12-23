import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { AdminForm, Field } from "@/components/admin/AdminForm";
import { CheckPayment, DeclineCancel } from "@/components/admin/PaymentActions";
import { updateOrder } from "@/app/actions/admin";
import { refundOrder } from "@/app/actions/admin-ops";
import type { OrderStatus } from "@prisma/client";

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CANCELLED"], PAID: ["PRINTING", "SHIPPED"], PRINTING: ["SHIPPED"], SHIPPED: ["DELIVERED"], DELIVERED: [], CANCELLED: [], REFUNDED: [],
};
const dt = (d: Date) => d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, user: true, events: { orderBy: { createdAt: "asc" } }, quote: true, refunds: { orderBy: { createdAt: "asc" } } } });
  if (!o) notFound();
  // Waitlist members who order in the first 48 hours after launch get a launch gift in the box.
  const waitlisted = o.user.email ? await db.waitlistEntry.findUnique({ where: { email: o.user.email.toLowerCase() } }) : null;
  const refundable = ["PAID", "PRINTING", "SHIPPED", "DELIVERED"].includes(o.status) && o.razorpayPaymentId && o.refundedPaise < o.totalPaise;
  const left = o.totalPaise - o.refundedPaise;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <div className="min-w-0">
        <Link href="/admin/orders" className="text-sm text-muted hover:text-ink">← Orders</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="num font-display text-3xl font-light tracking-tight">{o.number}</h1>
          <StatusPill status={o.status} />
        </div>
        <p className="mt-1 break-all text-sm text-muted">
          <Link href={`/admin/customers/${o.userId}`} className="underline underline-offset-2">{o.user.name ?? "Customer"}</Link> · {o.user.email} · {o.user.phone}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={`/invoice/${o.id}`} target="_blank" className="btn btn-ghost min-h-9 px-3 text-xs">Invoice</a>
          <a href={`/admin/orders/${o.id}/slip`} target="_blank" className="btn btn-ghost min-h-9 px-3 text-xs">Packing slip and label</a>
        </div>
        {waitlisted ? <p className="tape mt-4">Waitlist: add launch gift if ordered within 48 h of launch</p> : null}

        {o.cancelRequestedAt && ["PAID", "PRINTING", "SHIPPED"].includes(o.status) ? (
          <div className="mt-6 rounded-[var(--radius-card)] border border-bad/30 bg-bad/5 p-4 text-sm">
            <p className="font-semibold">The customer asked to cancel ({dt(o.cancelRequestedAt)})</p>
            <p className="mt-1 text-ink-2">Reason: {o.cancelReason || "not given"}</p>
            <p className="mt-2 text-ink-2">To accept, refund the full amount below. To refuse, decline and the order carries on.</p>
            <div className="mt-3"><DeclineCancel orderId={o.id} /></div>
          </div>
        ) : null}

        {o.status === "PENDING_PAYMENT" ? (
          <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-card p-4 text-sm">
            <p className="mb-3 text-ink-2">Not paid. If the customer says money was taken, check with Razorpay before doing anything else.</p>
            <CheckPayment orderId={o.id} />
          </div>
        ) : null}

        <ul className="mt-6 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
          {o.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-4 p-4 text-sm">
              <span><b>{it.name}</b> × {it.quantity}{it.variantLabel ? <span className="block text-muted">{it.variantLabel}</span> : null}{it.personalization ? <span className="mt-1 block rounded bg-tape/40 px-2 py-1 font-semibold">Text: “{it.personalization}”</span> : null}</span>
              <span className="num shrink-0">{rupees(it.unitPaise * it.quantity)}</span>
            </li>
          ))}
        </ul>
        {o.quote ? <p className="mt-3 text-sm">From quote <a className="underline" href={`/admin/quotes/${o.quote.id}`}>{o.quote.number}</a> · <a className="underline" href={`/api/files/${o.quote.fileKey}`}>download model</a></p> : null}
        <dl className="mt-4 grid max-w-xs gap-1 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="num">{rupees(o.subtotalPaise)}</dd></div>
          {o.discountPaise ? <div className="flex justify-between"><dt className="text-muted">Discount {o.couponCode}</dt><dd className="num">− {rupees(o.discountPaise)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="num">{rupees(o.shippingPaise)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Service</dt><dd className="num">{rupees(o.servicePaise)}</dd></div>
          <div className="flex justify-between font-bold"><dt>Total</dt><dd className="num">{rupees(o.totalPaise)}</dd></div>
          {o.refundedPaise ? <div className="flex justify-between text-bad"><dt>Refunded</dt><dd className="num">− {rupees(o.refundedPaise)}</dd></div> : null}
          <p className="hint break-all">Razorpay payment: {o.razorpayPaymentId ?? "not paid"}{o.razorpayOrderId ? ` · order ${o.razorpayOrderId}` : ""}</p>
        </dl>
        <div className="mt-6 rounded-[var(--radius-card)] border border-line bg-card p-4 text-sm leading-relaxed">
          <p className="label mb-1">Ship to</p>
          {o.shipName} · {o.shipPhone}<br />{o.shipLine1}{o.shipLine2 ? `, ${o.shipLine2}` : ""}<br />{o.shipCity}, {o.shipState} {o.shipPincode}
        </div>
        <h2 className="mt-8 font-semibold">History</h2>
        <ol className="mt-2 grid gap-1 text-sm text-muted">
          {o.events.map((e) => <li key={e.id}>{dt(e.createdAt)} · {e.type}{e.detail ? ` · ${e.detail}` : ""}</li>)}
        </ol>
      </div>

      <div className="grid h-fit gap-6">
        <div className="rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="font-semibold">Update</h2>
          <p className="hint mb-4">Moving to Shipped emails the tracking link. Delivered sends the thank-you email. To cancel a paid order, refund it below.</p>
          <AdminForm action={updateOrder} submit="Save">
            <input type="hidden" name="id" value={o.id} />
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" className="input" defaultValue={o.status}>
                <option value={o.status}>{o.status} (no change)</option>
                {NEXT[o.status].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <Field label="Courier" name="courier" defaultValue={o.courier ?? ""} placeholder="Delhivery, DTDC, India Post" />
            <Field label="Tracking number" name="trackingNumber" defaultValue={o.trackingNumber ?? ""} />
            <Field label="Tracking link" name="trackingUrl" defaultValue={o.trackingUrl ?? ""} placeholder="https://" />
            <div className="field"><label htmlFor="notes">Note (shown to the customer in cancel and refund emails)</label><textarea id="notes" name="notes" className="input" defaultValue={o.notes ?? ""} /></div>
          </AdminForm>
        </div>

        {refundable ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-card p-5">
            <h2 className="font-semibold">Refund</h2>
            <p className="hint mb-4">Sent through Razorpay to the customer&rsquo;s original payment method. Up to {rupees(left)} left. Leave the amount empty for the full {rupees(left)}; that also marks the order Refunded.</p>
            <AdminForm action={refundOrder} submit="Send refund" resetOnOk>
              <input type="hidden" name="id" value={o.id} />
              <Field label="Amount in ₹ (empty = full)" name="amount" inputMode="decimal" placeholder={(left / 100).toFixed(2)} />
              <Field label="Reason (the customer sees this)" name="reason" maxLength={200} placeholder="Cancelled on request, damaged in transit" />
              <Field label="Type REFUND to confirm" name="confirm" autoComplete="off" required />
            </AdminForm>
          </div>
        ) : null}

        {o.refunds.length ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-card p-5 text-sm">
            <h2 className="font-semibold">Refunds</h2>
            <ul className="mt-2 grid gap-1">
              {o.refunds.map((r) => <li key={r.id} className="flex justify-between gap-3"><span>{dt(r.createdAt)} · {r.status}</span><span className="num">{rupees(r.amountPaise)}</span></li>)}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
