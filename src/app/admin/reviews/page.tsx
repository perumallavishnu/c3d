import Link from "next/link";
import { db } from "@/lib/db";
import { Toggle } from "@/components/admin/Toggle";
import { setReviewHidden } from "@/app/actions/engage";

export default async function AdminReviews() {
  const reviews = await db.review.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { product: { select: { name: true, slug: true } }, user: { select: { name: true, email: true } } } });
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Reviews</h1>
      <p className="mt-2 text-sm text-muted">Only customers with a delivered order of the product can post. Hide anything abusive; hidden reviews disappear from the shop and the star average.</p>
      {reviews.length ? (
        <ul className="mt-6 grid gap-3">
          {reviews.map((r) => (
            <li key={r.id} className={`rounded-[var(--radius-card)] border border-line bg-card p-4 ${r.hidden ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    <span className="num text-gold">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span> · <Link href={`/p/${r.product.slug}`} className="link">{r.product.name}</Link>
                  </p>
                  <p className="text-xs text-muted">{r.user.name ?? r.user.email} · {r.createdAt.toLocaleDateString("en-IN")}</p>
                </div>
                <Toggle on={!r.hidden} labelOn="Shown" labelOff="Hidden" action={async (v) => { "use server"; await setReviewHidden(r.id, !v); }} />
              </div>
              {r.title ? <p className="mt-2 font-medium">{r.title}</p> : null}
              <p className="mt-1 whitespace-pre-line text-sm text-ink-2">{r.body}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-muted">No reviews yet.</p>
      )}
    </div>
  );
}
