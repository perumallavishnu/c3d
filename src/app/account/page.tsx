import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/session";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { signOut } from "@/auth";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

const date = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default async function Account() {
  const user = await requireCustomer("/account");
  const [orders, quotes, addresses] = await Promise.all([
    db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { items: true }, take: 50 }),
    db.quote.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.address.findMany({ where: { userId: user.id } }),
  ]);

  return (
    <div className="mx-auto max-w-[1000px] px-4 pt-10 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[clamp(2.3rem,1.8rem+2vw,3.4rem)]">Hi {user.name?.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-muted">{user.email} · {user.phone}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/wishlist" className="btn btn-ghost">Wishlist</Link>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
            <button className="btn btn-ghost">Sign out</button>
          </form>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="display display-tight text-2xl">Orders</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No orders yet. <Link href="/shop" className="link">Find something small to start with.</Link></p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-[18px] border border-line bg-card">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="grid grid-cols-[1fr_auto] gap-2 p-4 hover:bg-paper/60 sm:grid-cols-[180px_1fr_auto_auto] sm:items-center sm:gap-5">
                  <span className="num font-semibold">{o.number}</span>
                  <span className="col-span-2 truncate text-sm text-muted sm:col-span-1">{o.items.map((i) => i.name).join(", ")} · {date(o.createdAt)}</span>
                  <StatusPill status={o.status} />
                  <span className="num text-right font-semibold">{rupees(o.totalPaise)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="display display-tight text-2xl">Custom print quotes</h2>
          <Link href="/custom" className="text-sm font-semibold text-accent">New quote</Link>
        </div>
        {quotes.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Upload a 3D file and the price shows up here.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-[18px] border border-line bg-card">
            {quotes.map((q) => (
              <li key={q.id}>
                <Link href={`/account/quotes/${q.id}`} className="grid grid-cols-[1fr_auto] items-center gap-2 p-4 hover:bg-paper/60 sm:grid-cols-[140px_1fr_auto_auto] sm:gap-5">
                  <span className="num font-semibold">{q.number}</span>
                  <span className="col-span-2 truncate text-sm text-muted sm:col-span-1">{q.fileName}</span>
                  <StatusPill status={q.status} />
                  <span className="num text-right font-semibold">{q.quotedPaise ? rupees(q.quotedPaise) : "–"}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="display display-tight text-2xl">Saved addresses</h2>
        {addresses.length === 0 ? <p className="mt-3 text-sm text-muted">You add an address at checkout.</p> : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {addresses.map((a) => (
              <li key={a.id} className="rounded-[var(--radius-card)] border border-line bg-card p-4 text-sm leading-relaxed">
                <span className="font-semibold">{a.fullName}</span> · {a.phone}<br />
                {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
