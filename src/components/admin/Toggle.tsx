"use client";

import { useTransition } from "react";

/** A switch that calls a server action. The action re-checks the admin role itself. */
export function Toggle({ on, action, labelOn = "Visible", labelOff = "Hidden" }: { on: boolean; action: (next: boolean) => Promise<void>; labelOn?: string; labelOff?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={pending}
      onClick={() => start(() => action(!on))}
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${on ? "border-ok/30 bg-leaf-soft text-ok" : "border-line bg-paper-2 text-muted"} ${pending ? "opacity-50" : ""}`}
    >
      <span className={`relative h-3.5 w-6 rounded-full transition-colors ${on ? "bg-ok" : "bg-muted/40"}`}>
        <span className={`absolute top-0.5 size-2.5 rounded-full bg-white transition-transform ${on ? "translate-x-3" : "translate-x-0.5"}`} />
      </span>
      {on ? labelOn : labelOff}
    </button>
  );
}

export function ConfirmButton({ action, label, confirmText, className = "" }: { action: () => Promise<void>; label: string; confirmText: string; className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} className={`text-sm font-medium text-bad hover:underline ${className}`} onClick={() => confirm(confirmText) && start(() => action())}>
      {pending ? "Working" : label}
    </button>
  );
}
