import { db } from "@/lib/db";

// Read-only. The site has no way to edit or delete these rows.
export default async function AdminActivity({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const term = q.trim().slice(0, 80);
  const rows = await db.adminLog.findMany({
    where: term ? { OR: [{ action: { contains: term, mode: "insensitive" } }, { target: { contains: term, mode: "insensitive" } }, { adminEmail: { contains: term, mode: "insensitive" } }] } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-light tracking-tight">Activity</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">Every admin sign-in, refund, status change, product edit and block, with the IP it came from. If you see something you did not do, sign out of Google on all devices and change your Google password.</p>
        </div>
        <form className="flex w-full gap-2 sm:w-auto">
          <input name="q" defaultValue={term} className="input min-h-10 flex-1 sm:w-56" placeholder="Action, order no., email" aria-label="Search activity" />
          <button className="btn btn-ghost min-h-10">Search</button>
        </form>
      </div>
      {rows.length === 0 ? <p className="mt-8 text-sm text-muted">Nothing logged yet.</p> : (
        <ul className="mt-6 divide-y divide-line rounded-[var(--radius-card)] border border-line bg-card text-sm">
          {rows.map((r) => (
            <li key={r.id} className="grid gap-1 p-3 md:grid-cols-[150px_170px_1fr_auto] md:gap-4">
              <span className="text-xs text-muted">{r.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
              <span className="font-semibold">{r.action}</span>
              <span className="min-w-0 break-words">{r.target}{r.detail ? <span className="text-muted"> · {r.detail}</span> : null}</span>
              <span className="truncate text-xs text-muted">{r.adminEmail} · {r.ip}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
