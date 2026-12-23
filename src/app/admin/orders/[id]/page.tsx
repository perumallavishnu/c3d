import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { AdminForm, Field } from "@/components/admin/AdminForm";
import { updateOrder } from "@/app/actions/admin";
import type { OrderStatus } from "@prisma/client";

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CANCELLED"], PAID: ["PRINTING", "SHIPPED", "REFUNDED"], PRINTING: ["SHIPPED", "REFUNDED"], SHIPPED: ["DELIVERED"], DELIVERED: ["REFUNDED"], CANCELLED: [], REFUNDED: [],
};

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, user: true, events: { orderBy: { createdAt: "asc" } }, quote: true } });
  if (!o) notFound();
  // Waitlist members who order in the first 48 hours after launch get a launch gift in the box.
  const waitlisted = o.user.email ? await db.waitlistEntry.findUnique({ where: { email: o.user.email.toLowerCase() } }) : null;
  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="num font-display text-3xl font-bold tracking-tight">{o.number}</h1>
          <StatusPill status={o.status} />
        </div>
        <p className="mt-1 text-sm text-muted">{o.user.name} · {o.user.email} · {o.user.phone}</p>
        {waitlisted ? <p className="tape mt-3">Waitlist: add launch gift if ordered within 48 h of launch</p> : null}
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-card">
          {o.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-4 p-4 text-sm">
              <span><b>{it.name}</b> × {it.quantity}{it.variantLabel ? <span className="block text-muted">{it.variantLabel}</span> : null}{it.personalization ? <span className="mt-1 block rounded bg-marigold-soft px-2 py-1 font-semibold">Text: “{it.personalization}”</span> : null}</span>
              <span className="num">{rupees(it.unitPaise * it.quantity)}</span>
            </li>
          ))}
        </ul>
        {o.quote ? <p className="mt-3 text-sm">From quote <a className="underline" href={`/admin/quotes/${o.quote.id}`}>{o.quote.number}</a> · <a className="underline" href={`/api/files/${o.quote.fileKey}`}>download model</a></p> : null}
        <dl className="mt-4 grid max-w-xs gap-1 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="num">{rupees(o.subtotalPaise)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="num">{rupees(o.discountPaise)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="num">{rupees(o.shippingPaise)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Service</dt><dd className="num">{rupees(o.servicePaise)}</dd></div>
          <div className="flex justify-between font-bold"><dt>Total</dt><dd className="num">{rupees(o.totalPaise)}</dd></div>
          <p className="hint">Razorpay: {o.razorpayPaymentId ?? "not paid"}</p>
        </dl>
        <div className="mt-6 rounded-2xl border border-line bg-card p-4 text-sm leading-relaxed">
          <p className="label mb-1">Ship to</p>
          {o.shipName} · {o.shipPhone}<br />{o.shipLine1}{o.shipLine2 ? `, ${o.shipLine2}` : ""}<br />{o.shipCity}, {o.shipState} {o.shipPincode}
        </div>
        <h2 className="mt-8 font-semibold">History</h2>
        <ol className="mt-2 grid gap-1 text-sm text-muted">
          {o.events.map((e) => <li key={e.id}>{e.createdAt.toLocaleString("en-IN")} · {e.type}{e.detail ? ` · ${e.detail}` : ""}</li>)}
        </ol>
      </div>
      <div className="h-fit rounded-2xl border border-line bg-card p-5">
        <h2 className="font-semibold">Update</h2>
        <p className="hint mb-4">Moving to Shipped emails the tracking link. Delivered sends the thank-you email.</p>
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
          <div className="field"><label htmlFor="notes">Note (shown to the customer in cancel/refund emails)</label><textarea id="notes" name="notes" className="input" defaultValue={o.notes ?? ""} /></div>
        </AdminForm>
      </div>
    </div>
  );
}
