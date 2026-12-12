"use client";

import { useActionState, useState } from "react";
import { Star } from "@phosphor-icons/react";
import { submitReview } from "@/app/actions/engage";

export function ReviewForm({ productId, existing }: { productId: string; existing?: { rating: number; title: string | null; body: string } | null }) {
  const [state, action, pending] = useActionState(submitReview, null);
  const [rating, setRating] = useState(existing?.rating ?? 5);
  if (state?.ok) return <p className="rounded-[var(--radius-card)] bg-accent-soft p-5 text-[15px]">Thank you. Your review is live.</p>;
  return (
    <form action={action} className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-card p-5 md:p-6">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <fieldset>
        <legend className="label mb-2">Your rating</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => setRating(i)} aria-label={`${i} star${i > 1 ? "s" : ""}`} aria-pressed={rating === i} className="grid size-10 place-items-center text-gold">
              <Star size={26} weight={rating >= i ? "fill" : "light"} aria-hidden="true" />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="r-title">Headline (optional)</label>
        <input id="r-title" name="title" className="input" maxLength={80} defaultValue={existing?.title ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="r-body">Your review</label>
        <textarea id="r-body" name="body" className="input" required minLength={10} maxLength={1500} defaultValue={existing?.body ?? ""} placeholder="How did it look, how was the finish, was it a good gift?" />
      </div>
      {state?.error ? <p className="err" role="alert">{state.error}</p> : null}
      <button className="btn btn-ink w-fit" disabled={pending}>{pending ? "Posting" : existing ? "Update review" : "Post review"}</button>
    </form>
  );
}
