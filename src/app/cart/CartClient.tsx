"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Minus, Plus, Trash } from "@phosphor-icons/react";
import { removeItem, selectAll, setQuantity, setSelected } from "@/app/actions/cart";
import type { Line } from "@/lib/pricing";
import { ProductArt } from "@/components/ProductArt";

const inr = (p: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p / 100);

export function CartLines({ lines, guest = false }: { lines: Line[]; guest?: boolean }) {
  const [pending, start] = useTransition();
  const allSelected = lines.every((l) => l.selected);
  return (
    <div className={`mt-6 transition-opacity ${pending ? "opacity-60" : ""}`}>
      {guest ? (
        <div className="border-b border-line" />
      ) : (
        <label className="flex items-center gap-3 border-b border-line pb-3 text-sm font-medium">
          <input type="checkbox" className="size-4 accent-[var(--color-accent)]" checked={allSelected} onChange={(e) => start(() => selectAll(e.target.checked))} />
          Select all
        </label>
      )}
      <ul className="divide-y divide-line">
        {lines.map((l) => (
          <li key={l.cartItemId} className={`grid gap-4 py-5 ${guest ? "grid-cols-[72px_1fr] sm:grid-cols-[88px_1fr_auto]" : "grid-cols-[auto_72px_1fr] sm:grid-cols-[auto_88px_1fr_auto]"}`}>
            {guest ? null : <input type="checkbox" aria-label={`Buy ${l.name} now`} className="mt-1 size-4 accent-[var(--color-accent)]" checked={l.selected} onChange={(e) => start(() => setSelected(l.cartItemId, e.target.checked))} />}
            <Link href={`/p/${l.slug}`} className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper-2">
              {l.image ? <Image src={l.image} alt="" fill sizes="88px" className="object-cover" /> : <ProductArt category="" slug={l.slug} />}
            </Link>
            <div className="min-w-0">
              <Link href={`/p/${l.slug}`} className="font-semibold hover:underline">{l.name}</Link>
              {l.variantLabel ? <p className="text-sm text-muted">{l.variantLabel}</p> : null}
              {l.personalization ? <p className="text-sm text-muted">Text: “{l.personalization}”</p> : null}
              {l.problem ? <p className="err mt-1">{l.problem}</p> : null}
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-10 items-center rounded-[2px] border border-line bg-card">
                  <button className="grid h-full w-10 place-items-center" aria-label="Fewer" disabled={l.quantity <= 1} onClick={() => start(() => setQuantity(l.cartItemId, l.quantity - 1))}><Minus size={14} /></button>
                  <span className="num w-7 text-center text-sm font-semibold">{l.quantity}</span>
                  <button className="grid h-full w-10 place-items-center" aria-label="More" onClick={() => start(() => setQuantity(l.cartItemId, l.quantity + 1))}><Plus size={14} /></button>
                </div>
                <button className="inline-flex items-center gap-1 text-sm text-muted hover:text-bad" onClick={() => start(() => removeItem(l.cartItemId))}>
                  <Trash size={15} /> Remove
                </button>
              </div>
            </div>
            <p className={`num font-semibold sm:col-start-auto sm:text-right ${guest ? "col-start-2" : "col-start-3"}`}>{inr(l.linePaise)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CouponForm({ current, error, applied }: { current: string; error: string | null; applied: string | null }) {
  const router = useRouter();
  const [code, setCode] = useState(current);
  return (
    <form
      className="mt-5 grid gap-1.5 border-t border-line pt-5"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(code.trim() ? `/cart?coupon=${encodeURIComponent(code.trim().toUpperCase())}` : "/cart");
      }}
    >
      <label htmlFor="coupon" className="label">Offer code</label>
      <div className="flex gap-2">
        <input id="coupon" className="input uppercase" value={code} onChange={(e) => setCode(e.target.value)} placeholder="SANKRANTI15" aria-invalid={Boolean(error)} />
        <button className="btn btn-ghost">Apply</button>
      </div>
      {error ? <p className="err">{error}</p> : applied ? <p className="text-sm text-ok">{applied} applied</p> : null}
    </form>
  );
}
