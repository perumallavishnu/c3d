import type { Metadata } from "next";
import Link from "next/link";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { cookies } from "next/headers";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { getUser } from "@/lib/session";
import { priceCart } from "@/lib/pricing";
import { GUEST_CART_COOKIE, parseGuestCart, priceGuestCart } from "@/lib/guest-cart";
import { Summary } from "@/components/Summary";
import { CartLines, CouponForm } from "./CartClient";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Cart({ searchParams }: { searchParams: Promise<{ coupon?: string }> }) {
  const user = await getUser();
  const { coupon } = await searchParams;
  const guest = !user;
  const { lines, payable, totals, settings } = user
    ? await priceCart(user.id, coupon)
    : await priceGuestCart(parseGuestCart((await cookies()).get(GUEST_CART_COOKIE)?.value));
  const blocked = lines.some((l) => l.selected && l.problem);

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-[var(--gutter)] py-24 text-center">
        <p className="eyebrow">Your cart</p>
        <h1 className="display mt-4 text-[length:var(--t-l)]">Your cart is empty</h1>
        <p className="mt-4 text-ink-2">A name keychain or a door name plate is a lovely first order.</p>
        <Link href="/shop" className="btn btn-ink mt-8">Shop the collection</Link>
        <RecentlyViewed className="mt-20 text-left" />
      </div>
    );
  }

  const checkoutHref = `/checkout${totals.couponCode ? `?coupon=${encodeURIComponent(totals.couponCode)}` : ""}`;
  const disabled = blocked || payable.length === 0;

  return (
    <div className="mx-auto grid max-w-[1320px] gap-10 px-[var(--gutter)] pt-10 lg:grid-cols-[1fr_380px]">
      <div>
        <h1 className="display text-[clamp(2.3rem,1.8rem+2vw,3.4rem)]">Your cart</h1>
        <p className="mt-2 text-sm text-muted">
          {guest ? "Saved on this device. Sign in at checkout and it moves to your account." : "Tick the items you want to buy now. The rest stay saved here."}
        </p>
        <CartLines lines={lines} guest={guest} />
      </div>
      <aside className="h-fit rounded-[var(--radius-card)] border border-line bg-card p-6 lg:sticky lg:top-24">
        <h2 className="font-semibold">Order summary</h2>
        <p className="mt-1 text-sm text-muted">{payable.length} of {lines.length} items {guest ? "ready" : "selected"}</p>
        <div className="mt-5"><Summary t={totals} freeOver={settings.freeShippingOverPaise} /></div>
        {guest ? (
          <p className="mt-5 border-t border-line pt-5 text-sm text-muted">Have an offer code? You can apply it after signing in.</p>
        ) : (
          <CouponForm current={coupon ?? ""} error={totals.couponError} applied={totals.couponCode} />
        )}
        {blocked ? <p className="err mt-4">Remove or untick the items marked in red to continue.</p> : null}
        <Link
          href={guest ? `/login?next=${encodeURIComponent("/checkout")}` : checkoutHref}
          aria-disabled={disabled}
          className={`btn btn-primary mt-5 w-full ${disabled ? "pointer-events-none opacity-50" : ""}`}
        >
          {guest ? "Sign in and check out" : "Checkout"}
        </Link>
        <p className="mt-4 flex items-center justify-center gap-2 text-center text-[13px] text-muted">
          <ShieldCheck size={16} aria-hidden="true" className="text-accent" /> Secure payment: UPI, cards, netbanking, wallets
        </p>
      </aside>
    </div>
  );
}
