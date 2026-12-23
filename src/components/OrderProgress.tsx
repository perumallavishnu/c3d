"use client";
import { Check } from "@phosphor-icons/react";
type O = { status: string; createdAt: string; paidAt: string | null; shippedAt: string | null; deliveredAt: string | null };
const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");

/** Placed, paid, being made, shipped, delivered: where an order is, at a glance. Fits phone widths. */
export function OrderProgress({ o }: { o: O }) {
  if (o.status === "CANCELLED" || o.status === "REFUNDED") return <p className="text-sm text-ink-2">This order was {o.status === "REFUNDED" ? "refunded" : "cancelled"}.</p>;
  const at = ["PENDING_PAYMENT", "PAID", "PRINTING", "SHIPPED", "DELIVERED"].indexOf(o.status);
  const steps = [
    { label: "Placed", date: fmt(o.createdAt), done: true },
    { label: "Paid", date: fmt(o.paidAt), done: at >= 1 },
    { label: "Being made", date: "", done: at >= 2 },
    { label: "Shipped", date: fmt(o.shippedAt), done: at >= 3 },
    { label: "Delivered", date: fmt(o.deliveredAt), done: at >= 4 },
  ];
  const current = steps.findLastIndex((s) => s.done);
  return (
    <ol className="grid grid-cols-5" aria-label="Order progress">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex flex-col items-center text-center" aria-current={i === current ? "step" : undefined}>
          {i > 0 ? <span aria-hidden="true" className={`absolute right-1/2 top-3.5 h-0.5 w-full ${s.done ? "bg-ink" : "bg-line"}`} /> : null}
          <span className={`relative z-[1] grid size-7 place-items-center rounded-full border-2 ${s.done ? "border-ink bg-ink text-paper" : "border-line bg-card"} ${i === current ? "ring-4 ring-tape" : ""}`}>
            {s.done ? <Check size={14} weight="bold" aria-hidden="true" /> : null}
          </span>
          <span className={`mt-2 text-[12px] leading-tight sm:text-[13px] ${s.done ? "font-bold" : "text-muted"}`}>{s.label}</span>
          {s.date ? <span className="num text-[11px] text-muted">{s.date}</span> : null}
          <span className="sr-only">{s.done ? "done" : "not yet"}</span>
        </li>
      ))}
    </ol>
  );
}
