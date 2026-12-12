import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { AdminForm, Field } from "@/components/admin/AdminForm";
import { priceQuote } from "@/app/actions/admin";

export default async function AdminQuote({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const q = await db.quote.findUnique({ where: { id }, include: { user: true, order: true } });
  if (!q) notFound();
  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <div className="flex items-center gap-3"><h1 className="num font-display text-3xl font-bold tracking-tight">{q.number}</h1><StatusPill status={q.status} /></div>
        <p className="mt-1 text-sm text-muted">{q.user.name} · {q.user.email} · {q.user.phone}</p>
        <dl className="mt-6 grid grid-cols-[150px_1fr] gap-y-2.5 rounded-2xl border border-line bg-card p-5 text-sm">
          <dt className="text-muted">File</dt><dd><a href={`/api/files/${q.fileKey}`} className="font-semibold underline">{q.fileName}</a> <span className="text-muted">({(q.fileBytes / 1024 / 1024).toFixed(1)} MB)</span></dd>
          <dt className="text-muted">Material</dt><dd>{q.material}, {q.color}</dd>
          <dt className="text-muted">Quality / infill</dt><dd className="capitalize">{q.quality}, {q.infillPercent}%</dd>
          <dt className="text-muted">Quantity</dt><dd>{q.quantity}</dd>
          <dt className="text-muted">Volume</dt><dd className="num">{q.volumeCm3 ? `${q.volumeCm3.toFixed(1)} cm³` : "not measured (non-STL)"}</dd>
          <dt className="text-muted">Auto estimate</dt><dd className="num">{q.estimatePaise ? rupees(q.estimatePaise) : "–"}</dd>
          <dt className="text-muted">Customer notes</dt><dd>{q.notes ?? "–"}</dd>
        </dl>
        <p className="hint mt-3">Open the file in your slicer (Bambu Studio / Orca / Cura), check print time and grams, then price it. Rule of thumb: filament cost × 3 + ₹40 per print hour + packing.</p>
        {q.order ? <p className="mt-3 text-sm">Order: <a className="underline" href={`/admin/orders/${q.order.id}`}>{q.order.number}</a></p> : null}
      </div>
      {q.status === "SUBMITTED" || q.status === "QUOTED" ? (
        <div className="h-fit rounded-2xl border border-line bg-card p-5">
          <h2 className="font-semibold">Send the price</h2>
          <AdminForm action={priceQuote} submit="Email quote to customer" className="mt-4">
            <input type="hidden" name="id" value={q.id} />
            <input type="hidden" name="action" value="quote" />
            <Field label="Final price for the whole quote (₹)" name="price" inputMode="decimal" defaultValue={q.quotedPaise ? q.quotedPaise / 100 : q.estimatePaise ? Math.round(q.estimatePaise / 100) : ""} required />
            <Field label="Valid for (days)" name="validDays" type="number" defaultValue={7} />
            <div className="field"><label htmlFor="message">Message to the customer</label><textarea id="message" name="message" className="input" placeholder="e.g. We will print it lying flat for strength; ready in 3 days." /></div>
          </AdminForm>
          <div className="mt-6 border-t border-line pt-5">
            <AdminForm action={priceQuote} submit="Mark not printable">
              <input type="hidden" name="id" value={q.id} />
              <input type="hidden" name="action" value="reject" />
              <div className="field"><label htmlFor="rmessage">Reason</label><textarea id="rmessage" name="message" className="input" /></div>
            </AdminForm>
          </div>
        </div>
      ) : null}
    </div>
  );
}
