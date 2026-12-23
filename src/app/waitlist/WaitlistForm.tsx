"use client";
import { BotCheck } from "@/components/BotCheck";
import { useActionState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { joinWaitlist } from "@/app/actions/waitlist";

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, null);
  if (state?.ok) {
    return (
      <div className="rounded-[var(--radius-card)] bg-paper p-6" role="status">
        <span className="tape">You&rsquo;re in</span>
        <p className="display mt-4 text-[1.8rem] leading-tight">{state.again ? "You are already on the list." : "See you at the launch."}</p>
        <p className="mt-2 text-[15px] text-ink-2">We will email you when the doors open. Order with the same email in the first 48 hours and your launch gift goes in the box.</p>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-3 rounded-[var(--radius-card)] bg-paper p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="field">
          <label htmlFor="w-name">Your name</label>
          <input id="w-name" name="name" className="input" required maxLength={80} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="w-email">Email</label>
          <input id="w-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="w-phone">WhatsApp number (optional)</label>
        <input id="w-phone" name="phone" type="tel" className="input" maxLength={20} autoComplete="tel" inputMode="tel" />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="w-company">Company</label>
        <input id="w-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {state?.error ? <p className="text-[14px] font-bold text-bad" role="alert">{state.error}</p> : null}
      <BotCheck />
      <button className="btn btn-ink mt-1 w-full" disabled={pending}>
        {pending ? "Saving your spot…" : "Join the list"} <ArrowRight size={16} aria-hidden="true" />
      </button>
      <p className="text-[12.5px] text-muted">We only email you about the launch. One reply and you are off the list.</p>
    </form>
  );
}
