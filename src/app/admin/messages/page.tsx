import { db } from "@/lib/db";
import { Toggle } from "@/components/admin/Toggle";
import { setMessageHandled } from "@/app/actions/engage";

export default async function AdminMessages() {
  const msgs = await db.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Messages</h1>
      <p className="mt-2 text-sm text-muted">From the contact form. Each one is also emailed to your reply-to address.</p>
      {msgs.length ? (
        <ul className="mt-6 grid gap-3">
          {msgs.map((m) => (
            <li key={m.id} className={`rounded-[var(--radius-card)] border border-line bg-card p-4 ${m.handled ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{m.name} · <a href={`mailto:${m.email}`} className="link">{m.email}</a>{m.phone ? ` · ${m.phone}` : ""}</p>
                  <p className="text-xs text-muted">{m.createdAt.toLocaleString("en-IN")}{m.orderRef ? ` · order ${m.orderRef}` : ""}</p>
                </div>
                <Toggle on={m.handled} labelOn="Done" labelOff="To do" action={async (v) => { "use server"; await setMessageHandled(m.id, v); }} />
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-ink-2">{m.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-muted">No messages yet.</p>
      )}
    </div>
  );
}
