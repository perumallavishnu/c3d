import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";

// The owner's first screen answers one question: what do I need to print, pack or price right now?
export default async function AdminToday() {
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const [toPrint, toPrice, lowStock, month] = await Promise.all([
    db.order.findMany({ where: { status: { in: ["PAID", "PRINTING"] } }, include: { items: true }, orderBy: { paidAt: "asc" } }),
    db.quote.findMany({ where: { status: "SUBMITTED" }, include: { user: true }, orderBy: { createdAt: "asc" } }),
    db.productVariant.findMany({ where: { active: true, stock: { gt: 0, lte: 2 }, product: { status: "ACTIVE" } }, include: { product: true }, take: 10 }),
    db.order.aggregate({ where: { paidAt: { gte: startOfMonth }, status: { notIn: ["CANCELLED", "REFUNDED", "PENDING_PAYMENT"] } }, _sum: { totalPaise: true }, _count: true }),
  ]);
  const age = (d: Date | null) => (d ? `${Math.max(0, Math.round((Date.now() - d.getTime()) / 3600_000))} h ago` : "");

  return (
    <div className="grid gap-10">
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <h1 className="font-display text-3xl font-bold tracking-tight">Today</h1>
        <p className="num text-sm text-muted">This month: {month._count} paid order{month._count === 1 ? "" : "s"} · {rupees(month._sum.totalPaise ?? 0)}</p>
      </div>

      <section>
        <h2 className="font-semibold">To print and ship ({toPrint.length})</h2>
        {toPrint.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Nothing waiting. New paid orders appear here, oldest first.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card">
            {toPrint.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="grid gap-1 p-4 hover:bg-paper/60 sm:grid-cols-[170px_1fr_auto_auto] sm:items-center sm:gap-5">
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
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-card">
            {toPrice.map((q) => (
              <li key={q.id}>
                <Link href={`/admin/quotes/${q.id}`} className="grid gap-1 p-4 hover:bg-paper/60 sm:grid-cols-[130px_1fr_auto_auto] sm:items-center sm:gap-5">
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
