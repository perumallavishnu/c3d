"use client";

import { useActionState, useEffect, useState } from "react";
import type { Address } from "@prisma/client";
import { saveAddress, type FormState } from "@/app/actions/account";

const STATES = ["Andhra Pradesh", "Telangana", "Karnataka", "Tamil Nadu", "Kerala", "Maharashtra", "Odisha", "Delhi", "Gujarat", "West Bengal", "Uttar Pradesh", "Rajasthan", "Madhya Pradesh", "Punjab", "Haryana", "Bihar", "Assam", "Goa", "Jharkhand", "Chhattisgarh", "Uttarakhand", "Himachal Pradesh", "Jammu and Kashmir", "Puducherry", "Other"];

export function AddressPicker({ addresses, value, onChange, defaultName, defaultPhone }: { addresses: Address[]; value: string | null; onChange: (id: string) => void; defaultName: string; defaultPhone: string }) {
  const [adding, setAdding] = useState(addresses.length === 0);
  const [state, action, pending] = useActionState<FormState, FormData>(saveAddress, {});
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};
  useEffect(() => {
    if (state.ok) setAdding(false);
  }, [state]);

  return (
    <div className="grid gap-3">
      {addresses.map((a) => (
        <label key={a.id} className={`flex cursor-pointer gap-3 rounded-[var(--radius-card)] border p-4 transition-colors ${value === a.id ? "border-ink bg-card" : "border-line bg-card/60 hover:border-ink/40"}`}>
          <input type="radio" name="address" className="mt-1 accent-[var(--color-accent)]" checked={value === a.id} onChange={() => onChange(a.id)} />
          <span className="text-sm leading-relaxed">
            <span className="font-semibold">{a.fullName}</span> · {a.phone}
            <br />
            {a.line1}
            {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}
          </span>
        </label>
      ))}
      {adding ? (
        <form key={JSON.stringify(v)} action={action} className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5 sm:grid-cols-2">
          <div className="field">
            <label htmlFor="fullName">Receiver name</label>
            <input id="fullName" name="fullName" className="input" defaultValue={v.fullName ?? defaultName} required aria-invalid={Boolean(fe.fullName)} />
            {fe.fullName ? <p className="err">{fe.fullName}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="aphone">Phone</label>
            <input id="aphone" name="phone" className="input" inputMode="numeric" defaultValue={v.phone ?? defaultPhone.replace("+91", "")} required aria-invalid={Boolean(fe.phone)} />
            {fe.phone ? <p className="err">{fe.phone}</p> : null}
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="line1">House no., street</label>
            <input id="line1" name="line1" className="input" defaultValue={v.line1} autoComplete="address-line1" required aria-invalid={Boolean(fe.line1)} />
            {fe.line1 ? <p className="err">{fe.line1}</p> : null}
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="line2">Area, landmark (optional)</label>
            <input id="line2" name="line2" className="input" defaultValue={v.line2} autoComplete="address-line2" />
          </div>
          <div className="field">
            <label htmlFor="city">Town / city</label>
            <input id="city" name="city" className="input" defaultValue={v.city} required aria-invalid={Boolean(fe.city)} />
          </div>
          <div className="field">
            <label htmlFor="pincode">PIN code</label>
            <input id="pincode" name="pincode" className="input" defaultValue={v.pincode} inputMode="numeric" maxLength={6} required aria-invalid={Boolean(fe.pincode)} />
            {fe.pincode ? <p className="err">{fe.pincode}</p> : null}
          </div>
          <div className="field sm:col-span-2">
            <label htmlFor="state">State</label>
            <select id="state" name="state" className="input" defaultValue={v.state ?? "Andhra Pradesh"}>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {state.error ? <p className="err sm:col-span-2">{state.error}</p> : null}
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn btn-ink" disabled={pending}>{pending ? "Saving" : "Save address"}</button>
            {addresses.length > 0 ? <button type="button" className="btn btn-ghost" onClick={() => setAdding(false)}>Cancel</button> : null}
          </div>
        </form>
      ) : (
        <button type="button" className="btn btn-ghost w-fit" onClick={() => setAdding(true)}>Add a new address</button>
      )}
    </div>
  );
}
