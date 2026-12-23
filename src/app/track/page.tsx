import type { Metadata } from "next";
import Link from "next/link";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track your order", description: "See where your C3D WORLD order is with the order number and delivery phone number." };

export default function Track() {
  return (
    <div className="mx-auto max-w-[760px] px-[var(--gutter)] pb-24 pt-10 md:pt-16">
      <p className="eyebrow">Order status</p>
      <h1 className="display mt-3 text-[length:var(--t-xl)]">Track your <em>order</em></h1>
      <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">
        Enter the order number and the phone number it ships to. Signed in? <Link href="/account" className="link">My orders</Link> shows everything, with invoices.
      </p>
      <div className="mt-8"><TrackForm /></div>
    </div>
  );
}
