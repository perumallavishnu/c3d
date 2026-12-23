"use client";
import { useActionState } from "react";
import { trackOrder, type TrackState } from "@/app/actions/orders";
import { OrderProgress } from "@/components/OrderProgress";
import { BotCheck } from "@/components/BotCheck";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  const o = state.order;
  return (
    <div className="grid gap-8">
      <form action={action} className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="t-number">Order number</label>
            <input id="t-number" name="number" className="input num uppercase" placeholder="C3D-2612-AB3CD" required maxLength={24} autoComplete="off" />
            <p className="hint">In your confirmation email.</p>
          </div>
          <div className="field">
            <label htmlFor="t-phone">Delivery phone</label>
            <input id="t-phone" name="phone" type="tel" inputMode="tel" className="input num" placeholder="98xxxxxxxx" required maxLength={16} autoComplete="tel-national" />
            <p className="hint">The number the order ships to.</p>
          </div>
        </div>
        <BotCheck />
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-ink" disabled={pending}>{pending ? "Looking" : "Track order"}</button>
          {state.error ? <p className="err" role="alert">{state.error}</p> : null}
        </div>
      </form>

      {o ? (
        <section aria-live="polite" className="rounded-[var(--radius-card)] border border-line bg-card p-5 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="num text-xl">{o.number}</h2>
            <p className="text-sm text-muted">{o.items} item{o.items === 1 ? "" : "s"} to {o.city}</p>
          </div>
          <div className="mt-6"><OrderProgress o={o} /></div>
          {o.trackingNumber ? (
            <p className="mt-6 rounded-[var(--radius-card)] bg-paper-2 p-4 text-sm">
              Shipped with <b>{o.courier ?? "courier"}</b>, tracking <b className="num">{o.trackingNumber}</b>
              {o.trackingUrl ? <> · <a href={o.trackingUrl} target="_blank" rel="noopener noreferrer" className="link">Open courier tracking</a></> : null}
            </p>
          ) : o.status === "PAID" || o.status === "PRINTING" ? (
            <p className="mt-6 text-sm text-ink-2">We are making it now. The tracking number is emailed the day it ships.</p>
          ) : o.status === "PENDING_PAYMENT" ? (
            <p className="mt-6 text-sm text-ink-2">This order is not paid yet. Sign in and open My orders to pay.</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
