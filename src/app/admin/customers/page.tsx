import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";

const PAID = { notIn: ["CANCELLED", "REFUNDED", "PENDING_PAYMENT"] as ("CANCELLED" | "REFUNDED" | "PENDING_PAYMENT")[] };

export default async function AdminCustomers({ searchParams }: { searchParams: Promise<{ q?: string; f?: string }> }) {
  const { q = "", f = "all" } = await searchParams;
  const term = q.trim().slice(0, 80);
  const users = await db.user.findMany({
    where: {
      ...(term ? { OR: [{ email: { contains: term, mode: "insensitive" } }, { name: { contains: term, mode: "insensitive" } }, { phone: { contains: term } }] } : {}),
      ...(f === "blocked" ? { blockedAt: { not: null } } : {}),
      ...(f === "buyers" ? { orders: { some: { status: PAID } } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { orders: { where: { status: PAID }, select: { totalPaise: true, refundedPaise: true, paidAt: true } } },
  });
  const total = await db.user.count();
  const filters = [["all", "Everyone"], ["buyers", "Bought"], ["blocked", "Blocked"]] as const;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light tracking-tight">Customers</h1>
          <p className="num mt-1 text-sm text-muted">{total} accounts</p>
        </div>
        <form className="flex w-full gap-2 sm:w-auto">
          <input type="hidden" name="f" value={f} />
          <input name="q" defaultValue={term} className="input min-h-10 flex-1 sm:w-64" placeholder="Name, email or phone" aria-label="Search customers" />
          <button className="btn btn-ghost min-h-10">Search</button>
        </form>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map(([k, label]) => (
          <Link key={k} href={`/admin/customers?f=${k}${term ? `&q=${encodeURIComponent(term)}` : ""}`} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${k === f ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>{label}</Link>
        ))}
      </div>
      {users.length === 0 ? <p className="mt-8 text-sm text-muted">No customers match.</p> : (
        <ul className="mt-6 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
          {users.map((u) => {
            const spent = u.orders.reduce((s, o) => s + o.totalPaise - o.refundedPaise, 0);
            const last = u.orders.map((o) => o.paidAt).filter(Boolean).sort((a, b) => b!.getTime() - a!.getTime())[0];
            return (
              <li key={u.id}>
                <Link href={`/admin/customers/${u.id}`} className="grid gap-1 p-4 hover:bg-paper-2 sm:grid-cols-[1.4fr_1fr_auto_auto] sm:items-center sm:gap-5">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{u.name ?? "No name yet"}{u.role === "ADMIN" ? <span className="tape tape--ink ml-2 !text-[9px]">Admin</span> : null}{u.blockedAt ? <span className="ml-2 rounded-full bg-bad/10 px-2 py-0.5 text-[11px] font-bold text-bad">Blocked</span> : null}</span>
                    <span className="block truncate text-sm text-muted">{u.email}</span>
                  </span>
                  <span className="num text-sm text-muted">{u.phone ?? "no phone"}</span>
                  <span className="num text-sm">{u.orders.length} order{u.orders.length === 1 ? "" : "s"} · {rupees(spent)}</span>
                  <span className="text-xs text-muted">{last ? `last ${last.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : `joined ${u.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
