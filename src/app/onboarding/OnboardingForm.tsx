"use client";

import { useActionState } from "react";
import { completeOnboarding, type FormState } from "@/app/actions/account";

export function OnboardingForm({ defaultName, next }: { defaultName: string; next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(completeOnboarding, {});
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};
  return (
    <form action={action} className="mt-8 grid gap-5 rounded-[22px] border border-line bg-card p-6">
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" className="input" defaultValue={v.name ?? defaultName} key={`n${v.name ?? ""}`} autoComplete="name" required aria-invalid={Boolean(fe.name)} />
        {fe.name ? <p className="err">{fe.name}</p> : null}
      </div>
      <div className="field">
        <label htmlFor="phone">Mobile number</label>
        <div className="flex">
          <span className="grid place-items-center rounded-l-[11px] border border-r-0 border-line bg-paper-2 px-3 text-sm font-medium">+91</span>
          <input id="phone" name="phone" className="input rounded-l-none" inputMode="numeric" autoComplete="tel-national" defaultValue={v.phone ?? ""} key={`p${v.phone ?? ""}`} placeholder="10-digit number" required aria-invalid={Boolean(fe.phone)} />
        </div>
        {fe.phone ? <p className="err">{fe.phone}</p> : <p className="hint">For delivery updates and to confirm custom text. Never shared or sold.</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-ink-2">
        <input type="checkbox" name="marketing" defaultChecked className="mt-1 size-4 accent-[var(--color-accent)]" />
        Email me about festival offers and new designs (at most twice a month).
      </label>
      {state.error ? <p className="err">{state.error}</p> : null}
      <button className="btn btn-primary" disabled={pending}>{pending ? "Saving" : "Save and continue"}</button>
    </form>
  );
}
