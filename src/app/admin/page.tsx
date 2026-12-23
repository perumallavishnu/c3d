import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";

const DAY = 864e5;
const SOLD = { notIn: ["CANCELLED", "REFUNDED", "PENDING_PAYMENT"] as ("CANCELLED" | "REFUNDED" | "PENDING_PAYMENT")[] };

// The owner's first screen: how the shop is doing, then what to print, pack, price or answer right now.
export default async function AdminToday() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const since30 = new Date(today.getTime() - 29 * DAY);
  const since60 = new Date(today.getTime() - 59 * DAY);
  const [toPrint, toPrice, lowStock, paid60, cancels, unpaid, newCustomers, top] = await Promise.all([
    db.order.findMany({ where: { status: { in: ["PAID", "PRINTING"] } }, include: { items: true }, orderBy: { paidAt: "asc" } }),
    db.quote.findMany({ where: { status: "SUBMITTED" }, include: { user: true }, orderBy: { createdAt: "asc" } }),
    db.productVariant.findMany({ where: { active: true, stock: { gt: 0, lte: 2 }, product: { status: "ACTIVE" } }, include: { product: true }, take: 10 }),
    db.order.findMany({ where: { paidAt: { gte: since60 }, status: SOLD }, select: { paidAt: true, totalPaise: true, refundedPaise: true } }),
    db.order.findMany({ where: { cancelRequestedAt: { not: null }, status: { in: ["PAID", "PRINTING", "SHIPPED"] } }, orderBy: { cancelRequestedAt: "asc" } }),
    db.order.count({ where: { status: "PENDING_PAYMENT", createdAt: { gte: since30 } } }),
    db.user.count({ where: { createdAt: { gte: since30 }, role: "CUSTOMER" } }),
    db.orderItem.groupBy({ by: ["name"], where: { order: { paidAt: { gte: since30 }, status: SOLD } }, _sum: { quantity: true, unitPaise: true }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
  ]);

  const net = (o: { totalPaise: number; refundedPaise: number }) => o.totalPaise - o.refundedPaise;
  const last30 = paid60.filter((o) => o.paidAt! >= since30);
  const prev30 = paid60.filter((o) => o.paidAt! < since30);
  const rev30 = last30.reduce((s, o) => s + net(o), 0);
  const revPrev = prev30.reduce((s, o) => s + net(o), 0);
  const revToday = last30.filter((o) => o.paidAt! >= today).reduce((s, o) => s + net(o), 0);
  const aov = last30.length ? Math.round(rev30 / last30.length) : 0;
  const change = revPrev ? Math.round(((rev30 - revPrev) / revPrev) * 100) : null;

  const days = Array.from({ length: 30 }, (_, i) => {
    const start = new Date(since30.getTime() + i * DAY);
    const end = new Date(start.getTime() + DAY);
    const v = last30.filter((o) => o.paidAt! >= start && o.paidAt! < end).reduce((s, o) => s + net(o), 0);
    return { start, v };
  });
  const max = Math.max(1, ...days.map((d) => d.v));
  const age = (d: Date | null) => (d ? `${Math.max(0, Math.round((Date.now() - d.getTime()) / 3600_000))} h ago` : "");

  const kpis: [string, string, string?][] = [
    ["Today", rupees(revToday)],
    ["Last 30 days", rupees(rev30), change == null ? "no earlier data" : `${change >= 0 ? "+" : ""}${change}% vs the 30 days before`],
    ["Paid orders", String(last30.length), `average ${rupees(aov)}`],
    ["New customers", String(newCustomers), "last 30 days"],
    ["Unpaid checkouts", String(unpaid), "last 30 days"],
  ];

  return (
    <div className="grid gap-10">
      <h1 className="font-display text-3xl font-light tracking-tight">Today</h1>

      <section aria-label="Shop numbers" className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {kpis.map(([label, value, sub]) => (
          <div key={label} className="rounded-[var(--radius-card)] border border-line bg-card p-4">
            <p className="eyebrow">{label}</p>
            <p className="num mt-2 text-2xl">{value}</p>
            {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="font-semibold">Sales, last 30 days</h2>
          <div className="mt-5 flex h-40 items-end gap-[3px]" role="img" aria-label={`Daily sales for the last 30 days, highest ${rupees(max)}`}>
            {days.map((d) => (
              <div key={d.start.toISOString()} className="group relative flex h-full flex-1 items-end">
                <div className={`w-full rounded-t-[2px] ${d.v ? "bg-ink" : "bg-line"}`} style={{ height: `${d.v ? Math.max(4, (d.v / max) * 100) : 2}%` }} />
                <span className="num pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[11px] text-paper group-hover:block">
                  {d.start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {rupees(d.v)}
                </span>
              </div>
            ))}
          </div>
          <div className="num mt-2 flex justify-between text-[11px] text-muted">
            <span>{since30.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
            <span>Today</span>
          </div>
        </div>
        <div className="rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="font-semibold">Best sellers, last 30 days</h2>
          {top.length === 0 ? <p className="mt-3 text-sm text-muted">No sales yet.</p> : (
            <ol className="mt-3 grid gap-2 text-sm">
              {top.map((t, i) => (
                <li key={t.name} className="flex justify-between gap-3"><span className="truncate"><span className="num mr-2 text-muted">{i + 1}</span>{t.name}</span><span className="num shrink-0">{t._sum.quantity} sold</span></li>
              ))}
            </ol>
          )}
        </div>
      </section>

      {cancels.length ? (
        <section>
          <h2 className="font-semibold">Asked to cancel ({cancels.length})</h2>
          <ul className="mt-3 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
            {cancels.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="grid gap-1 p-4 hover:bg-paper-2 sm:grid-cols-[170px_1fr_auto] sm:items-center sm:gap-5">
                  <span className="num font-semibold">{o.number}</span>
                  <span className="text-sm">{o.shipName}: {o.cancelReason || "no reason given"}</span>
                  <span className="text-xs text-muted">{age(o.cancelRequestedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <h2 className="font-semibold">To print and ship ({toPrint.length})</h2>
        {toPrint.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing waiting. New paid orders appear here, oldest first.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
            {toPrint.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="grid gap-1 p-4 hover:bg-paper-2 sm:grid-cols-[170px_1fr_auto_auto] sm:items-center sm:gap-5">
                  <span className="num font-semibold">{o.number}</span>
                  <span className="text-sm">{o.items.map((i) => `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} × ${i.quantity}${i.personalization ? ` “${i.personalization}”` : ""}`).join(" · ")}</span>
                  <span className="text-xs text-muted">paid {age(o.paidAt)}</span>
                  <StatusPill status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-semibold">Files to price ({toPrice.length})</h2>
        {toPrice.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No quote requests waiting.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
            {toPrice.map((q) => (
              <li key={q.id}>
                <Link href={`/admin/quotes/${q.id}`} className="grid gap-1 p-4 hover:bg-paper-2 sm:grid-cols-[130px_1fr_auto_auto] sm:items-center sm:gap-5">
                  <span className="num font-semibold">{q.number}</span>
                  <span className="truncate text-sm">{q.fileName} · {q.quantity} × {q.material} · {q.user.name}</span>
                  <span className="num text-sm text-muted">{q.estimatePaise ? `est. ${rupees(q.estimatePaise)}` : "no estimate"}</span>
                  <span className="text-xs text-muted">{age(q.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {lowStock.length ? (
        <section>
          <h2 className="font-semibold">Running low on ready stock</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {lowStock.map((v) => (
              <li key={v.id}><Link className="underline" href={`/admin/products/${v.productId}`}>{v.product.name} · {v.label}</Link> <span className="num text-muted">({v.stock} left)</span></li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
