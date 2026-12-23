import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import type { OrderStatus, Prisma } from "@prisma/client";

const FILTERS: [string, Prisma.OrderWhereInput | null][] = [
  ["Active", { status: { in: ["PAID", "PRINTING", "SHIPPED"] as OrderStatus[] } }],
  ["To print", { status: { in: ["PAID", "PRINTING"] as OrderStatus[] } }],
  ["Cancel requests", { cancelRequestedAt: { not: null }, status: { in: ["PAID", "PRINTING", "SHIPPED"] as OrderStatus[] } }],
  ["Unpaid", { status: "PENDING_PAYMENT" }],
  ["Delivered", { status: "DELIVERED" }],
  ["Cancelled", { status: { in: ["CANCELLED", "REFUNDED"] as OrderStatus[] } }],
  ["All", null],
];

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  const { f = "Active", q = "" } = await searchParams;
  const term = q.trim().slice(0, 60);
  const where = FILTERS.find(([k]) => k === f)?.[1] ?? null;
  const orders = await db.order.findMany({
    where: {
      ...(where ?? {}),
      ...(term ? { OR: [{ number: { contains: term.toUpperCase() } }, { shipName: { contains: term, mode: "insensitive" } }, { shipPhone: { contains: term } }, { user: { email: { contains: term, mode: "insensitive" } } }] } : {}),
    },
    include: { items: { select: { quantity: true } } },
    orderBy: { createdAt: "desc" },
    take: 150,
  });
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = today.slice(0, 8) + "01";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-light tracking-tight">Orders</h1>
        <form className="flex w-full gap-2 sm:w-auto">
          <input type="hidden" name="f" value={f} />
          <input name="q" defaultValue={term} className="input min-h-10 flex-1 sm:w-64" placeholder="Order no., name, phone, email" aria-label="Search orders" />
          <button className="btn btn-ghost min-h-10">Search</button>
        </form>
      </div>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {FILTERS.map(([k]) => (
          <Link key={k} href={`/admin/orders?f=${encodeURIComponent(k)}`} aria-current={k === f ? "page" : undefined} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium ${k === f ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>{k}</Link>
        ))}
      </div>
      {orders.length === 0 ? <p className="mt-8 text-sm text-muted">No orders match.</p> : (
        <ul className="mt-6 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 p-4 hover:bg-paper-2 md:grid-cols-[170px_1.2fr_110px_auto_110px] md:items-center">
                <span className="num font-semibold">{o.number}{o.cancelRequestedAt && !["CANCELLED", "REFUNDED"].includes(o.status) ? <span className="ml-2 rounded-full bg-bad/10 px-2 py-0.5 text-[10px] font-bold text-bad">CANCEL?</span> : null}</span>
                <span className="num text-right font-semibold md:order-last">{rupees(o.totalPaise)}</span>
                <span className="min-w-0 truncate text-sm">{o.shipName} <span className="text-muted">· {o.shipCity} · {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)</span></span>
                <span className="hidden text-sm text-muted md:block">{o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                <span className="justify-self-end md:justify-self-start"><StatusPill status={o.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <form action="/admin/orders/export" className="mt-10 flex flex-wrap items-end gap-3 rounded-[var(--radius-card)] border border-line bg-card p-4">
        <div className="field"><label htmlFor="from">Paid from</label><input id="from" name="from" type="date" className="input min-h-10" defaultValue={monthStart} /></div>
        <div className="field"><label htmlFor="to">to</label><input id="to" name="to" type="date" className="input min-h-10" defaultValue={today} /></div>
        <button className="btn btn-ghost min-h-10">Download CSV</button>
        <p className="hint w-full">Paid orders with GST, refunds and payment ids, for your accountant.</p>
      </form>
    </div>
  );
}
