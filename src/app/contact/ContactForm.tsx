"use client";

import { BotCheck } from "@/components/BotCheck";
import { useActionState } from "react";
import { sendContact } from "@/app/actions/engage";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, null);
  if (state?.ok) {
    return (
      <div className="h-fit rounded-[var(--radius-card)] bg-accent-soft p-8">
        <p className="display text-2xl">Thank you, your message is with us.</p>
        <p className="mt-2 text-[15px] text-ink-2">We will reply to your email within one working day.</p>
      </div>
    );
  }
  return (
    <form action={action} className="grid h-fit gap-4 rounded-[var(--radius-card)] border border-line bg-card p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="c-name">Your name</label>
          <input id="c-name" name="name" className="input" required maxLength={80} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" />
        </div>
        <div className="field">
          <label htmlFor="c-phone">Phone (optional)</label>
          <input id="c-phone" name="phone" type="tel" className="input" maxLength={20} autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor="c-order">Order number (if any)</label>
          <input id="c-order" name="orderRef" className="input" maxLength={40} placeholder="C3D-…" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-msg">Message</label>
        <textarea id="c-msg" name="message" className="input min-h-36" required minLength={10} maxLength={3000} />
      </div>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="c-company">Company</label>
        <input id="c-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {state?.error ? <p className="err" role="alert">{state.error}</p> : null}
      <BotCheck />
      <button className="btn btn-ink w-fit" disabled={pending}>{pending ? "Sending" : "Send message"}</button>
    </form>
  );
}
