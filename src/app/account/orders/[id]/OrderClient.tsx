"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowsClockwise, Receipt } from "@phosphor-icons/react";
import { PayButton } from "@/components/PayButton";
import { resumePayment } from "@/app/actions/checkout";
import { buyAgain, cancelMyUnpaidOrder, requestCancel } from "@/app/actions/orders";

export function ResumePay({ orderId, total }: { orderId: string; total: string }) {
  return <PayButton label={`Pay ${total}`} init={() => resumePayment(orderId)} />;
}

export function InvoiceLink({ orderId }: { orderId: string }) {
  return (
    <a href={`/invoice/${orderId}`} className="btn btn-ghost min-h-10 px-3 text-sm">
      <Receipt size={16} aria-hidden="true" /> Invoice
    </a>
  );
}

export function BuyAgain({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => { const r = await buyAgain(orderId); if (r.ok) router.push("/cart"); else setErr(r.error ?? "Could not add."); })}
        className="btn btn-ghost min-h-10 px-3 text-sm"
      >
        <ArrowsClockwise size={16} aria-hidden="true" /> {pending ? "Adding" : "Buy again"}
      </button>
      {err ? <span className="err" role="alert">{err}</span> : null}
    </span>
  );
}

export function CancelUnpaid({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => confirm("Cancel this unpaid order?") && start(async () => { await cancelMyUnpaidOrder(orderId); router.refresh(); })} className="text-sm font-semibold text-muted underline-offset-2 hover:text-bad hover:underline">
      {pending ? "Cancelling" : "Cancel this order"}
    </button>
  );
}

export function RequestCancel({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (msg?.ok) return <p className="text-sm text-ok" role="status">{msg.text}</p>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-muted underline-offset-2 hover:text-ink hover:underline">Need to cancel?</button>;
  return (
    <form
      className="grid max-w-md gap-3"
      onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await requestCancel(orderId, reason); setMsg({ ok: r.ok, text: r.message ?? r.error ?? "" }); if (r.ok) router.refresh(); }); }}
    >
      <label htmlFor="cancel-why" className="text-sm font-semibold">Why do you want to cancel? (optional)</label>
      <textarea id="cancel-why" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} className="input min-h-20" placeholder="Ordered the wrong size, spelling mistake in the name…" />
      <p className="hint">If we have not started printing, you get a full refund. Personalised pieces already made cannot be cancelled.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-ink min-h-10" disabled={pending}>{pending ? "Sending" : "Send request"}</button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted hover:text-ink">Keep my order</button>
        {msg && !msg.ok ? <span className="err" role="alert">{msg.text}</span> : null}
      </div>
    </form>
  );
}
