import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { rupees } from "@/lib/money";
import { brand } from "@/lib/brand";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/Logo";
import { PrintBar } from "@/components/PrintBar";

export const metadata: Metadata = { title: "Invoice", robots: { index: false } };
export const dynamic = "force-dynamic";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// A printable invoice. Only the customer who placed the order, or an admin, can open it.
export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/invoice/${id}`)}`);
  const order = await db.order.findUnique({ where: { id }, include: { items: true, refunds: true } });
  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) notFound();
  if (!order.paidAt) notFound();
  const settings = await getSettings();
  const taxable = order.totalPaise - order.taxIncludedPaise;

  return (
    <div data-bare className="mx-auto max-w-[820px] px-5 py-8 print:p-0">
      <PrintBar back={user.role === "ADMIN" && order.userId !== user.id ? `/admin/orders/${order.id}` : `/account/orders/${order.id}`} />
      <article className="rounded-[var(--radius-card)] border border-line bg-card p-6 text-sm print:border-0 md:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
          <div>
            <Logo height={44} className="text-ink" />
            <p className="mt-3 leading-relaxed text-ink-2">{brand.legalName}<br />{brand.city}<br />{brand.email}{settings.gstin ? <><br />GSTIN {settings.gstin}</> : null}</p>
          </div>
          <div className="text-right">
            <p className="eyebrow">{settings.gstin ? "Tax invoice" : "Invoice"}</p>
            <p className="num mt-1 text-xl">{order.number}</p>
            <p className="mt-1 text-muted">Date {fmt(order.paidAt)}</p>
          </div>
        </header>
        <section className="grid gap-6 border-b border-line py-6 sm:grid-cols-2">
          <div className="leading-relaxed">
            <p className="label mb-1">Billed and shipped to</p>
            {order.shipName} · {order.shipPhone}<br />{order.shipLine1}{order.shipLine2 ? `, ${order.shipLine2}` : ""}<br />{order.shipCity}, {order.shipState} {order.shipPincode}
          </div>
          <div className="leading-relaxed sm:text-right">
            <p className="label mb-1">Payment</p>
            Paid online via Razorpay<br /><span className="num break-all text-muted">{order.razorpayPaymentId}</span>
          </div>
        </section>
        <table className="mt-6 w-full">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-medium">Item</th><th className="py-2 text-right font-medium">Rate</th><th className="py-2 text-right font-medium">Qty</th><th className="py-2 text-right font-medium">Amount</th></tr></thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it.id} className="border-b border-line align-top">
                <td className="py-3 pr-3">{it.name}{it.variantLabel ? <span className="block text-muted">{it.variantLabel}</span> : null}{it.personalization ? <span className="block text-muted">“{it.personalization}”</span> : null}</td>
                <td className="num py-3 text-right">{rupees(it.unitPaise)}</td>
                <td className="num py-3 text-right">{it.quantity}</td>
                <td className="num py-3 text-right">{rupees(it.unitPaise * it.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto mt-4 grid w-full max-w-72 gap-1.5">
          <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="num">{rupees(order.subtotalPaise)}</dd></div>
          {order.discountPaise ? <div className="flex justify-between"><dt className="text-muted">Discount {order.couponCode}</dt><dd className="num">− {rupees(order.discountPaise)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="num">{order.shippingPaise ? rupees(order.shippingPaise) : "Free"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Service and payment</dt><dd className="num">{rupees(order.servicePaise)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total paid</dt><dd className="num">{rupees(order.totalPaise)}</dd></div>
          {order.taxIncludedPaise ? (
            <>
              <div className="flex justify-between text-muted"><dt>Taxable value</dt><dd className="num">{rupees(taxable)}</dd></div>
              <div className="flex justify-between text-muted"><dt>GST {settings.gstPercent}% included</dt><dd className="num">{rupees(order.taxIncludedPaise)}</dd></div>
            </>
          ) : null}
          {order.refundedPaise ? <div className="flex justify-between text-bad"><dt>Refunded</dt><dd className="num">− {rupees(order.refundedPaise)}</dd></div> : null}
        </dl>
        <p className="mt-10 text-xs text-muted">Thank you for supporting a small studio. Questions about this invoice: {brand.email}. This is a computer-generated invoice and needs no signature.</p>
      </article>
    </div>
  );
}
