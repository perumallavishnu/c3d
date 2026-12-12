import Link from "next/link";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";

export default async function AdminQuotes() {
  const quotes = await db.quote.findMany({ include: { user: true }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight">Quotes</h1>
      {quotes.length === 0 ? <p className="mt-6 text-sm text-muted">No uploads yet. Share the /custom link on Instagram and WhatsApp to get the first ones.</p> : (
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-medium">Quote</th><th className="py-2 font-medium">File</th><th className="py-2 font-medium">Status</th><th className="py-2 text-right font-medium">Price</th></tr></thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.id} className="border-b border-line">
                <td className="py-3"><Link className="num font-semibold hover:underline" href={`/admin/quotes/${q.id}`}>{q.number}</Link><span className="block text-xs text-muted">{q.user.name}</span></td>
                <td className="max-w-[260px] truncate py-3">{q.fileName}</td>
                <td className="py-3"><StatusPill status={q.status} /></td>
                <td className="num py-3 text-right">{q.quotedPaise ? rupees(q.quotedPaise) : q.estimatePaise ? `est. ${rupees(q.estimatePaise)}` : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
