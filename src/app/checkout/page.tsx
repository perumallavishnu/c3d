import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireCustomer } from "@/lib/session";
import { priceCart } from "@/lib/pricing";
import { db } from "@/lib/db";
import { Summary } from "@/components/Summary";
import { CheckoutClient } from "./CheckoutClient";
import { rupees } from "@/lib/money";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Checkout({ searchParams }: { searchParams: Promise<{ coupon?: string }> }) {
  const user = await requireCustomer("/checkout");
  const { coupon } = await searchParams;
  const [{ payable, lines, totals, settings }, addresses] = await Promise.all([
    priceCart(user.id, coupon),
    db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
  ]);
  if (payable.length === 0 || lines.some((l) => l.selected && l.problem)) redirect("/cart");

  return (
    <div className="mx-auto grid max-w-[1320px] gap-10 px-[var(--gutter)] pt-10  lg:grid-cols-[1fr_400px]">
      <div>
        <h1 className="display text-[clamp(2.3rem,1.8rem+2vw,3.4rem)]">Checkout</h1>
        <h2 className="mt-8 font-semibold">Deliver to</h2>
        <CheckoutClient addresses={addresses} coupon={totals.couponCode} defaultName={user.name ?? ""} defaultPhone={user.phone ?? ""} total={rupees(totals.totalPaise)} />
      </div>
      <aside className="h-fit rounded-[22px] border border-line bg-card p-6 lg:sticky lg:top-24">
        <h2 className="font-semibold">You are buying</h2>
        <ul className="mt-4 divide-y divide-line text-sm">
          {payable.map((l) => (
            <li key={l.cartItemId} className="flex justify-between gap-3 py-2.5">
              <span>
                {l.name} × {l.quantity}
                {l.variantLabel ? <span className="block text-muted">{l.variantLabel}</span> : null}
                {l.personalization ? <span className="block text-muted">“{l.personalization}”</span> : null}
              </span>
              <span className="num shrink-0">{rupees(l.linePaise)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-line pt-4"><Summary t={totals} freeOver={settings.freeShippingOverPaise} /></div>
      </aside>
    </div>
  );
}
