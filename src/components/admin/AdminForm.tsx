"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { AdminState } from "@/app/actions/admin";

export function AdminForm({ action, children, submit = "Save", className = "", resetOnOk = false }: { action: (s: AdminState, f: FormData) => Promise<AdminState>; children: React.ReactNode; submit?: string; className?: string; resetOnOk?: boolean }) {
  const [state, formAction, pending] = useActionState<AdminState, FormData>(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    // Submitted via onSubmit (not the action prop) so React does not wipe the owner's edits when saving fails.
    <form
      ref={ref}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className={`grid gap-4 ${className}`}
    >
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-ink" disabled={pending}>{pending ? "Saving" : submit}</button>
        {state.ok ? <p className="text-sm font-medium text-ok" role="status">{state.ok}</p> : null}
        {state.error ? <p className="err" role="alert">{state.error}</p> : null}
      </div>
    </form>
  );
}

export function Field({ label, name, hint, className = "", id, ...rest }: { label: string; name: string; hint?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const fid = id ?? name;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={fid}>{label}</label>
      <input id={fid} name={name} className="input" {...rest} />
      {hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}

export function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-2.5 text-sm font-medium">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-[var(--color-accent)]" />
      {label}
    </label>
  );
}
