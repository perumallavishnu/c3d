import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCustomer } from "@/lib/session";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { QuotePay } from "./QuotePay";

export const metadata: Metadata = { title: "Quote", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireCustomer("/account");
  const { id } = await params;
  const quote = await db.quote.findFirst({ where: { id, userId: user.id }, include: { order: true } });
  if (!quote) notFound();
  const addresses = await db.address.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const payable = quote.status === "QUOTED" && (!quote.expiresAt || quote.expiresAt > new Date());

  return (
    <div className="mx-auto max-w-[760px] px-4 pt-10 md:px-6">
      <p className="text-sm text-muted">Custom print quote</p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="num text-2xl font-semibold tracking-tight">{quote.number}</h1>
        <StatusPill status={quote.status} />
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 rounded-[22px] border border-line bg-card p-6 text-sm">
        <dt className="text-muted">File</dt><dd className="font-medium break-all">{quote.fileName}</dd>
        <dt className="text-muted">Material</dt><dd className="font-medium">{quote.material}, {quote.color}</dd>
        <dt className="text-muted">Quality</dt><dd className="font-medium capitalize">{quote.quality}, {quote.infillPercent}% infill</dd>
        <dt className="text-muted">Quantity</dt><dd className="font-medium">{quote.quantity}</dd>
        {quote.volumeCm3 ? <><dt className="text-muted">Model volume</dt><dd className="num font-medium">{quote.volumeCm3.toFixed(1)} cm³</dd></> : null}
        {quote.estimatePaise ? <><dt className="text-muted">Automatic estimate</dt><dd className="num font-medium">{rupees(quote.estimatePaise)}</dd></> : null}
        {quote.quotedPaise ? <><dt className="text-muted">Final price</dt><dd className="num text-lg font-bold">{rupees(quote.quotedPaise)}</dd></> : null}
        {quote.adminMessage ? <><dt className="text-muted">Note from us</dt><dd>{quote.adminMessage}</dd></> : null}
      </dl>
      {quote.status === "SUBMITTED" ? <p className="mt-6 text-ink-2">We are checking your file. You will get an email with the final price within one working day.</p> : null}
      {payable ? (
        <div className="mt-8">
          <h2 className="font-semibold">Deliver to</h2>
          <QuotePay quoteId={quote.id} addresses={addresses} defaultName={user.name ?? ""} defaultPhone={user.phone ?? ""} />
        </div>
      ) : null}
      {quote.order ? <p className="mt-6"><Link className="text-accent underline" href={`/account/orders/${quote.order.id}`}>View order {quote.order.number}</Link></p> : null}
    </div>
  );
}
