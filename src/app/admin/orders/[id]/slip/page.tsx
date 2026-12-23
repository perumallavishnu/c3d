import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { brand } from "@/lib/brand";
import { Logo, Cube } from "@/components/Logo";
import { PrintBar } from "@/components/PrintBar";

// Packing slip for the box (what to pack, including the extras) plus a cut-out address label.
// Prices are left off on purpose: gifts are often shipped to someone else.
export default async function Slip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true, user: true } });
  if (!o) notFound();
  const waitlisted = await db.waitlistEntry.findUnique({ where: { email: o.user.email.toLowerCase() } });
  const extras = [...brand.inTheBox.map((x) => x.title), ...(waitlisted ? ["Launch gift (waitlist)"] : [])];

  return (
    <div data-bare className="mx-auto max-w-[820px] px-5 py-8 print:p-0">
      <PrintBar back={`/admin/orders/${o.id}`} label="Print slip and label" />
      <article className="rounded-[var(--radius-card)] border border-line bg-card p-6 text-sm print:border-0 md:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
          <Logo height={36} className="text-ink" />
          <div className="text-right"><p className="eyebrow">Packing slip</p><p className="num mt-1 text-lg">{o.number}</p></div>
        </div>
        <table className="mt-4 w-full">
          <thead><tr className="border-b border-line text-left text-muted"><th className="w-8 py-2" aria-label="Packed" /><th className="py-2 font-medium">Item</th><th className="py-2 text-right font-medium">Qty</th></tr></thead>
          <tbody>
            {o.items.map((it) => (
              <tr key={it.id} className="border-b border-line align-top">
                <td className="py-3"><span className="inline-block size-4 border border-ink" aria-hidden="true" /></td>
                <td className="py-3">{it.name}{it.variantLabel ? <span className="block text-muted">{it.variantLabel}</span> : null}{it.personalization ? <span className="mt-1 block font-bold">Text: “{it.personalization}”</span> : null}</td>
                <td className="num py-3 text-right text-base">{it.quantity}</td>
              </tr>
            ))}
            {extras.map((x) => (
              <tr key={x} className="border-b border-line text-ink-2">
                <td className="py-2"><span className="inline-block size-4 border border-ink" aria-hidden="true" /></td>
                <td className="py-2">{x}</td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-ink-2">Thank you for ordering from {brand.name}. Made to order in {brand.city.split(",")[0]} and finished by hand.</p>

        <div className="mt-10 border-t-2 border-dashed border-ink/40 pt-2 text-center text-[11px] text-muted">cut along the line and stick on the box</div>
        <div className="mx-auto mt-4 grid max-w-[480px] gap-4 rounded-[8px] border-2 border-ink p-5">
          <div>
            <p className="eyebrow">Deliver to</p>
            <p className="mt-2 text-lg font-bold leading-snug">{o.shipName}</p>
            <p className="text-base leading-snug">{o.shipLine1}{o.shipLine2 ? `, ${o.shipLine2}` : ""}<br />{o.shipCity}, {o.shipState}</p>
            <p className="num mt-1 text-2xl font-bold tracking-wider">{o.shipPincode}</p>
            <p className="num mt-1 text-base">Phone {o.shipPhone}</p>
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-line pt-3 text-xs text-ink-2">
            <p>From: {brand.legalName}, {brand.city}<br />Order {o.number}</p>
            <Cube size={34} className="shrink-0 text-ink" />
          </div>
        </div>
      </article>
    </div>
  );
}
