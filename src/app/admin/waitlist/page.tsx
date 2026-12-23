import { db } from "@/lib/db";
import { launchAt } from "@/lib/launch";

export default async function AdminWaitlist() {
  const rows = await db.waitlistEntry.findMany({ orderBy: { createdAt: "desc" } });
  const at = launchAt();
  const csv = ["name,email,phone,joined", ...rows.map((r) => [r.name ?? "", r.email, r.phone ?? "", r.createdAt.toISOString()].map((v) => `"${v.replace(/"/g, '""')}"`).join(","))].join("\n");
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Waitlist</h1>
        <p className="mt-1 text-sm text-muted">
          {rows.length} {rows.length === 1 ? "person" : "people"} ·{" "}
          {at ? `Shop opens ${at.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}` : "Launch time not set (PRELAUNCH_UNTIL). The shop is open."}
        </p>
        <p className="mt-1 text-sm text-muted">Orders from these emails show a “Waitlist: add launch gift” flag.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-muted"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th><th className="p-3">Joined</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}><td className="p-3">{r.name}</td><td className="p-3">{r.email}</td><td className="p-3">{r.phone}</td><td className="num p-3">{r.createdAt.toLocaleDateString("en-IN")}</td></tr>
            ))}
            {rows.length === 0 ? <tr><td colSpan={4} className="p-6 text-muted">Nobody yet. Share /waitlist with your launch videos.</td></tr> : null}
          </tbody>
        </table>
      </div>
      {rows.length ? (
        <details className="rounded-2xl border border-line bg-card p-4 text-sm">
          <summary className="cursor-pointer font-semibold">Copy as CSV (for a spreadsheet or email tool)</summary>
          <textarea readOnly className="input mt-3 h-48 w-full font-mono text-xs" defaultValue={csv} />
        </details>
      ) : null}
    </div>
  );
}
