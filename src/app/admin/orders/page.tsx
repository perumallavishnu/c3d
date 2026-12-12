import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import type { OrderStatus } from "@prisma/client";

const FILTERS: [string, OrderStatus[] | null][] = [
  ["Active", ["PAID", "PRINTING", "SHIPPED"]],
  ["Unpaid", ["PENDING_PAYMENT"]],
  ["Delivered", ["DELIVERED"]],
  ["Cancelled", ["CANCELLED", "REFUNDED"]],
  ["All", null],
];

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ f?: string; q?: string }> }) {
  const { f = "Active", q } = await searchParams;
  const statuses = FILTERS.find(([k]) => k === f)?.[1] ?? null;
  const orders = await db.order.findMany({
    where: {
      ...(statuses ? { status: { in: statuses } } : {}),
      ...(q ? { OR: [{ number: { contains: q.toUpperCase() } }, { shipName: { contains: q, mode: "insensitive" } }, { shipPhone: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-tight">Orders</h1>
        <form className="flex gap-2">
          <input type="hidden" name="f" value={f} />
          <input name="q" defaultValue={q} className="input min-h-10 w-56" placeholder="Order no., name or phone" aria-label="Search orders" />
          <button className="btn btn-ghost min-h-10">Search</button>
        </form>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map(([k]) => (
          <Link key={k} href={`/admin/orders?f=${k}`} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${k === f ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>{k}</Link>
        ))}
      </div>
      {orders.length === 0 ? <p className="mt-8 text-sm text-muted">No orders match.</p> : (
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-medium">Order</th><th className="py-2 font-medium">Customer</th><th className="hidden py-2 font-medium sm:table-cell">Placed</th><th className="py-2 font-medium">Status</th><th className="py-2 text-right font-medium">Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-line">
                <td className="py-3"><Link href={`/admin/orders/${o.id}`} className="num font-semibold underline-offset-2 hover:underline">{o.number}</Link></td>
                <td className="py-3">{o.shipName}<span className="block text-xs text-muted">{o.shipCity}</span></td>
                <td className="hidden py-3 text-muted sm:table-cell">{o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                <td className="py-3"><StatusPill status={o.status} /></td>
                <td className="num py-3 text-right font-semibold">{rupees(o.totalPaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
