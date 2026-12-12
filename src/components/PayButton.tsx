"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmPayment, devSimulatePayment, type PayInit } from "@/app/actions/checkout";
import { brand } from "@/lib/brand";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/** Starts a payment. `init` runs on the server and returns the amount; the browser never decides it. */
export function PayButton({ init, label, disabled }: { init: () => Promise<PayInit>; label: string; disabled?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setError(null);
    const res = await init();
    if (!res.ok) {
      setError(res.error);
      setBusy(false);
      return;
    }
    const done = () => router.push(`/account/orders/${res.orderId}?placed=1`);

    if (res.devMode) {
      // Local development without Razorpay keys: simulate success so the whole flow can be tested.
      if (confirm(`DEV MODE: simulate a successful payment of ₹${res.amount / 100}?`)) {
        await devSimulatePayment(res.orderId);
        done();
      } else setBusy(false);
      return;
    }

    if (!(await loadRazorpay()) || !window.Razorpay) {
      setError("Could not load the payment window. Check your connection and try again.");
      setBusy(false);
      return;
    }
    const rzp = new window.Razorpay({
      key: res.keyId,
      amount: res.amount,
      currency: "INR",
      name: brand.name,
      description: "Made to order, finished by hand",
      order_id: res.razorpayOrderId,
      prefill: { name: res.name, email: res.email, contact: res.phone },
      theme: { color: "#B4472B" },
      modal: { ondismiss: () => setBusy(false) },
      handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        const v = await confirmPayment({ orderId: res.orderId, razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature });
        if (v.ok) done();
        else {
          setError(v.error ?? "We could not verify the payment. If money was debited, it will reflect within minutes.");
          setBusy(false);
        }
      },
    });
    rzp.on("payment.failed", () => {
      setError("The payment failed. No money was taken; you can try again.");
      setBusy(false);
    });
    rzp.open();
  }

  return (
    <div className="grid gap-2">
      <button type="button" className="btn btn-primary w-full" onClick={pay} disabled={busy || disabled}>
        {busy ? "Opening payment" : label}
      </button>
      {error ? <p className="err" role="alert">{error}</p> : null}
    </div>
  );
}
