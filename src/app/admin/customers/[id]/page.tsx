import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { AdminForm, Field } from "@/components/admin/AdminForm";
import { setBlocked } from "@/app/actions/admin-ops";

export default async function AdminCustomer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await db.user.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: "desc" } },
      addresses: true,
      quotes: { orderBy: { createdAt: "desc" }, take: 10 },
      accounts: { select: { provider: true } },
      _count: { select: { reviews: true, wishlist: true, cartItems: true } },
    },
  });
  if (!u) notFound();
  const paid = u.orders.filter((o) => !["PENDING_PAYMENT", "CANCELLED", "REFUNDED"].includes(o.status));
  const spent = paid.reduce((s, o) => s + o.totalPaise - o.refundedPaise, 0);
  const waitlisted = await db.waitlistEntry.findUnique({ where: { email: u.email.toLowerCase() } });

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="min-w-0">
        <Link href="/admin/customers" className="text-sm text-muted hover:text-ink">← Customers</Link>
        <h1 className="mt-2 font-display text-3xl font-light tracking-tight">{u.name ?? "No name yet"}</h1>
        <p className="mt-1 break-all text-sm text-muted">{u.email} · {u.phone ?? "no phone"}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-line bg-card px-2.5 py-1">Joined {u.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          <span className="rounded-full border border-line bg-card px-2.5 py-1">Signs in with {u.accounts.length ? u.accounts.map((a) => a.provider).join(", ") : "email link"}</span>
          {u.emailVerified ? <span className="rounded-full border border-line bg-card px-2.5 py-1">Email verified</span> : null}
          {waitlisted ? <span className="tape">Waitlist</span> : null}
          {u.blockedAt ? <span className="rounded-full bg-bad/10 px-2.5 py-1 font-bold text-bad">Blocked: {u.blockReason}</span> : null}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Paid orders", String(paid.length)], ["Spent", rupees(spent)], ["Reviews", String(u._count.reviews)], ["In cart", String(u._count.cartItems)]].map(([k, v]) => (
            <div key={k} className="rounded-[var(--radius-card)] border border-line bg-card p-3"><dt className="eyebrow">{k}</dt><dd className="num mt-1 text-xl">{v}</dd></div>
          ))}
        </dl>

        <h2 className="mt-8 font-semibold">Orders</h2>
        {u.orders.length === 0 ? <p className="mt-2 text-sm text-muted">No orders yet.</p> : (
          <ul className="mt-3 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card">
            {u.orders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-paper-2">
                  <span className="num font-semibold">{o.number}</span>
                  <span className="text-sm text-muted">{o.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  <StatusPill status={o.status} />
                  <span className="num font-semibold">{rupees(o.totalPaise)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {u.quotes.length ? (
          <>
            <h2 className="mt-8 font-semibold">Custom quotes</h2>
            <ul className="mt-3 grid gap-1 text-sm">
              {u.quotes.map((q) => <li key={q.id}><Link className="underline" href={`/admin/quotes/${q.id}`}>{q.number}</Link> · {q.fileName} · {q.status}</li>)}
            </ul>
          </>
        ) : null}
      </div>

      <div className="grid h-fit gap-6">
        <div className="rounded-[var(--radius-card)] border border-line bg-card p-5">
          <h2 className="font-semibold">Addresses</h2>
          {u.addresses.length === 0 ? <p className="mt-2 text-sm text-muted">None saved.</p> : (
            <ul className="mt-3 grid gap-3 text-sm leading-relaxed">
              {u.addresses.map((a) => <li key={a.id}>{a.fullName} · {a.phone}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}, {a.state} {a.pincode}</li>)}
            </ul>
          )}
        </div>
        {u.role !== "ADMIN" ? (
          <div className="rounded-[var(--radius-card)] border border-line bg-card p-5">
            <h2 className="font-semibold">{u.blockedAt ? "Unblock" : "Block this customer"}</h2>
            <p className="hint mb-4">{u.blockedAt ? "They will be able to sign in and order again." : "Use for fake accounts or fraud. They are signed out at once and cannot sign in, order or send forms. Past orders stay."}</p>
            <AdminForm action={setBlocked} submit={u.blockedAt ? "Unblock" : "Block"}>
              <input type="hidden" name="id" value={u.id} />
              <input type="hidden" name="block" value={u.blockedAt ? "0" : "1"} />
              {u.blockedAt ? null : <Field label="Reason (only you see this)" name="reason" required maxLength={200} />}
            </AdminForm>
          </div>
        ) : null}
      </div>
    </div>
  );
}
