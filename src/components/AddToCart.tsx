"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus } from "@phosphor-icons/react";
import { addToCart } from "@/app/actions/cart";

type Variant = { id: string; label: string; pricePaise: number; stock: number };
type Props = {
  productId: string;
  basePaise: number;
  comparePaise: number | null;
  variants: Variant[];
  stock: number;
  madeToOrder: boolean;
  leadDays: number;
  personalizable: boolean;
  personalizationLabel: string | null;
  personalizationMax: number;
};

/** Working days from today (Sundays off), as "Tue 16 Dec". */
function dispatchBy(days: number) {
  const d = new Date();
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) left--;
  }
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

const inr = (p: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p / 100);

export function AddToCart(p: Props) {
  const router = useRouter();
  const [variantId, setVariantId] = useState<string | null>(p.variants[0]?.id ?? null);
  const [qty, setQty] = useState(1);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [pending, start] = useTransition();

  const v = p.variants.find((x) => x.id === variantId) ?? null;
  const price = v ? v.pricePaise : p.basePaise;
  const stock = v ? v.stock : p.stock;
  const canBuy = stock > 0 || p.madeToOrder;

  function submit(goToCart: boolean) {
    setError(null);
    if (p.personalizable && !text.trim()) {
      setError(`Type the ${p.personalizationLabel?.toLowerCase() ?? "text"} first.`);
      return;
    }
    start(async () => {
      const res = await addToCart({ productId: p.productId, variantId, quantity: qty, personalization: p.personalizable ? text.trim() : null });
      if (!res.ok) {
        setError(res.error ?? "Could not add this item.");
        return;
      }
      setAdded(true);
      router.refresh();
      if (goToCart) router.push("/cart");
      else setTimeout(() => setAdded(false), 2200);
    });
  }

  return (
    <div className="grid gap-6">
      <div className="flex items-baseline gap-3">
        <span className="num text-[1.75rem] font-semibold tracking-tight">{inr(price)}</span>
        {!v && p.comparePaise ? <span className="num text-lg text-muted line-through">{inr(p.comparePaise)}</span> : null}
        <span className="text-sm text-muted">incl. taxes</span>
      </div>

      {p.variants.length > 0 ? (
        <fieldset>
          <legend className="label mb-2">Size / finish</legend>
          <div className="flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => setVariantId(x.id)}
                aria-pressed={x.id === variantId}
                className={`rounded-[var(--radius-card)] border px-4 py-2.5 text-left text-sm transition-colors ${x.id === variantId ? "border-ink bg-ink text-paper" : "border-line bg-card hover:border-ink hover:bg-gold-soft"}`}
              >
                <span className="block font-semibold">{x.label}</span>
                <span className={`num block text-xs ${x.id === variantId ? "text-paper/70" : "text-muted"}`}>
                  {inr(x.pricePaise)} · {x.stock > 0 ? `${x.stock} ready` : "made to order"}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      {p.personalizable ? (
        <div className="field">
          <label htmlFor="personal">{p.personalizationLabel ?? "Your text"}</label>
          <input id="personal" className="input" value={text} maxLength={p.personalizationMax} onChange={(e) => setText(e.target.value)} placeholder="Type exactly as it should appear" aria-invalid={Boolean(error && !text)} />
          <p className="hint num">
            {text.length}/{p.personalizationMax} characters. Telugu text: write it here and we will confirm the spelling on WhatsApp.
          </p>
        </div>
      ) : null}

      <div className="flex items-center gap-3">
        <div className="flex h-12 items-center rounded-[2px] border border-ink bg-card">
          <button type="button" className="grid h-full w-11 place-items-center rounded-[2px] transition-colors hover:bg-gold-soft" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer">
            <Minus size={16} />
          </button>
          <span className="num w-8 text-center font-semibold" aria-live="polite">{qty}</span>
          <button type="button" className="grid h-full w-11 place-items-center rounded-[2px] transition-colors hover:bg-gold-soft" onClick={() => setQty((q) => Math.min(50, q + 1))} aria-label="More">
            <Plus size={16} />
          </button>
        </div>
        <p className="text-sm text-muted">{stock >= qty ? `Ships tomorrow, ${dispatchBy(1)}` : canBuy ? `Made to order, dispatched by ${dispatchBy(p.leadDays)}` : "Out of stock"}</p>
      </div>

      {error ? <p className="err" role="alert">{error}</p> : null}

      <div className="grid gap-2.5 sm:grid-cols-2">
        <button type="button" className="btn btn-primary" disabled={!canBuy || pending} onClick={() => submit(true)}>
          Buy now
        </button>
        <button type="button" className="btn btn-ghost" disabled={!canBuy || pending} onClick={() => submit(false)}>
          {added ? (
            <>
              <Check size={18} weight="bold" className="text-ok" /> Added
            </>
          ) : pending ? (
            "Adding"
          ) : (
            "Add to cart"
          )}
        </button>
      </div>
    </div>
  );
}
