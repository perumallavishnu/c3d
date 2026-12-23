import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { razorpayConfigured } from "@/lib/razorpay";
import { CheckPayment } from "@/components/admin/PaymentActions";

const TABS = [["received", "Received"], ["refunds", "Refunds"], ["unpaid", "Unpaid checkouts"], ["events", "Razorpay events"]] as const;
const dt = (d: Date) => d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default async function AdminPayments({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "received" } = await searchParams;
  const since30 = new Date(Date.now() - 30 * 864e5);
  const [received, refunds, unpaid, events, sums] = await Promise.all([
    tab === "received" ? db.order.findMany({ where: { paidAt: { not: null } }, orderBy: { paidAt: "desc" }, take: 100 }) : [],
    tab === "refunds" ? db.refund.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { order: true } }) : [],
    tab === "unpaid" ? db.order.findMany({ where: { status: "PENDING_PAYMENT" }, orderBy: { createdAt: "desc" }, take: 100 }) : [],
    tab === "events" ? db.paymentEvent.findMany({ orderBy: { createdAt: "desc" }, take: 100 }) : [],
    Promise.all([
      db.order.aggregate({ where: { paidAt: { gte: since30 } }, _sum: { totalPaise: true, servicePaise: true }, _count: true }),
      db.refund.aggregate({ where: { createdAt: { gte: since30 } }, _sum: { amountPaise: true } }),
    ]),
  ]);
  const [paid30, refunded30] = sums;
  const gross = paid30._sum.totalPaise ?? 0;
  const back = refunded30._sum.amountPaise ?? 0;

  return (
    <div>
      <h1 className="font-display text-3xl font-light tracking-tight">Payments</h1>
      {!razorpayConfigured() ? <p className="tape mt-3">Razorpay keys not set: checkout runs in test mode</p> : null}

      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Received, 30 days", rupees(gross)], ["Refunded, 30 days", rupees(back)], ["Net", rupees(gross - back)], ["Payments", String(paid30._count)]].map(([k, v]) => (
          <div key={k} className="rounded-[var(--radius-card)] border border-line bg-card p-4"><dt className="eyebrow">{k}</dt><dd className="num mt-2 text-2xl">{v}</dd></div>
        ))}
      </dl>

      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Payment views">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`/admin/payments?tab=${k}`} aria-current={k === tab ? "page" : undefined} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${k === tab ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>{label}</Link>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "received" ? (
          received.length === 0 ? <p className="text-sm text-muted">No payments yet.</p> : (
            <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
              {received.map((o) => (
                <li key={o.id} className="grid gap-1 p-4 text-sm sm:grid-cols-[150px_1fr_1fr_auto] sm:items-center sm:gap-4">
                  <Link href={`/admin/orders/${o.id}`} className="num font-semibold underline-offset-2 hover:underline">{o.number}</Link>
                  <span className="truncate">{o.shipName}</span>
                  <span className="num truncate text-xs text-muted">{o.razorpayPaymentId} · {dt(o.paidAt!)}</span>
                  <span className="num text-right font-semibold">{rupees(o.totalPaise)}{o.refundedPaise ? <span className="block text-xs font-normal text-bad">− {rupees(o.refundedPaise)} refunded</span> : null}</span>
                </li>
              ))}
            </ul>
          )
        ) : null}

        {tab === "refunds" ? (
          refunds.length === 0 ? <p className="text-sm text-muted">No refunds. Refund an order from its page in Orders.</p> : (
            <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
              {refunds.map((r) => (
                <li key={r.id} className="grid gap-1 p-4 text-sm sm:grid-cols-[150px_1fr_auto_auto] sm:items-center sm:gap-4">
                  <Link href={`/admin/orders/${r.orderId}`} className="num font-semibold underline-offset-2 hover:underline">{r.order.number}</Link>
                  <span className="truncate">{r.reason ?? "no reason"} <span className="text-xs text-muted">by {r.byEmail}, {dt(r.createdAt)}</span></span>
                  <span className="text-xs text-muted">{r.status}{r.razorpayRefundId ? ` · ${r.razorpayRefundId}` : ""}</span>
                  <span className="num text-right font-semibold">{rupees(r.amountPaise)}</span>
                </li>
              ))}
            </ul>
          )
        ) : null}

        {tab === "unpaid" ? (
          <>
            <p className="mb-4 max-w-2xl text-sm text-muted">Checkouts that did not finish. If a customer says money left their account, use Check with Razorpay: it marks the order paid only if Razorpay confirms a completed payment for the exact amount.</p>
            {unpaid.length === 0 ? <p className="text-sm text-muted">None.</p> : (
              <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
                {unpaid.map((o) => (
                  <li key={o.id} className="grid gap-2 p-4 text-sm md:grid-cols-[150px_1fr_auto_auto] md:items-center md:gap-4">
                    <Link href={`/admin/orders/${o.id}`} className="num font-semibold underline-offset-2 hover:underline">{o.number}</Link>
                    <span className="truncate">{o.shipName} · {o.shipPhone} <span className="text-xs text-muted">{dt(o.createdAt)}</span></span>
                    <span className="num font-semibold">{rupees(o.totalPaise)}</span>
                    <CheckPayment orderId={o.id} />
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : null}

        {tab === "events" ? (
          <>
            <p className="mb-4 max-w-2xl text-sm text-muted">Messages Razorpay sent to the shop. Each one is checked against your webhook secret before anything happens; forged ones are refused and never listed here.</p>
            {events.length === 0 ? <p className="text-sm text-muted">None yet. Set the webhook in the Razorpay dashboard (see README).</p> : (
              <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card text-sm">
                {events.map((e) => (
                  <li key={e.id} className="grid gap-1 p-3 sm:grid-cols-[160px_1fr_auto_auto] sm:gap-4">
                    <span className="text-xs text-muted">{dt(e.createdAt)}</span>
                    <span className="font-semibold">{e.type}</span>
                    <span className="num text-xs text-muted">{e.orderRef ?? ""} {e.paymentId ?? ""}</span>
                    <span className="num">{e.amount != null ? rupees(e.amount) : ""}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
