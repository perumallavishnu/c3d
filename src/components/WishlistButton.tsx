"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "@phosphor-icons/react";
import { toggleWishlist } from "@/app/actions/engage";

export function WishlistButton({ productId, initial }: { productId: string; initial: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-pressed={saved}
      disabled={pending}
      className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-2 transition-colors hover:text-ink"
      onClick={() =>
        start(async () => {
          const res = await toggleWishlist(productId);
          if (res.needLogin) router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
          else if (res.ok) setSaved(Boolean(res.saved));
        })
      }
    >
      <Heart size={20} weight={saved ? "fill" : "light"} className={saved ? "text-accent" : ""} aria-hidden="true" />
      {saved ? "Saved to wishlist" : "Save to wishlist"}
    </button>
  );
}
