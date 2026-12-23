"use client";
import { useState, useTransition } from "react";
import { cancelUnpaid, syncPayment, declineCancel } from "@/app/actions/admin-ops";

/** "Check with Razorpay" for an unpaid order, with the answer shown in place. */
export function CheckPayment({ orderId, canCancel = true }: { orderId: string; canCancel?: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  return (
    <span className="flex flex-wrap items-center gap-3">
      <button type="button" disabled={pending} onClick={() => start(async () => setMsg(await syncPayment(orderId)))} className="btn btn-ghost min-h-9 px-3 text-xs">
        {pending ? "Checking" : "Check with Razorpay"}
      </button>
      {canCancel ? (
        <button type="button" disabled={pending} onClick={() => confirm("Cancel this unpaid order? No money was taken.") && start(() => cancelUnpaid(orderId))} className="text-xs font-semibold text-bad hover:underline">
          Cancel order
        </button>
      ) : null}
      {msg ? <span role="status" className={`text-xs ${msg.error ? "text-bad" : "text-ok"}`}>{msg.error ?? msg.ok}</span> : null}
    </span>
  );
}

export function DeclineCancel({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => confirm("Keep the order going and clear the request?") && start(() => declineCancel(orderId))} className="btn btn-ghost min-h-9 px-3 text-xs">
      {pending ? "Saving" : "Decline, keep the order"}
    </button>
  );
}
