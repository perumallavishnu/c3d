import Link from "next/link";
import { Mark } from "@/components/Logo";
import { brand } from "@/lib/brand";

const COLS = [
  {
    h: "Shop",
    links: [
      { href: "/shop", label: "The full collection" },
      { href: "/custom", label: "Custom orders" },
      { href: "/account", label: "Track my order" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/about", label: "About us" },
    ],
  },
  {
    h: "Help",
    links: [
      { href: "/help", label: "Help and FAQ" },
      { href: "/contact", label: "Contact us" },
      { href: "/legal/shipping", label: "Delivery" },
      { href: "/legal/refunds", label: "Returns and refunds" },
      { href: "/legal/terms", label: "Terms of sale" },
      { href: "/legal/privacy", label: "Privacy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-28 bg-ink text-paper md:mt-36">
      <div className="mx-auto grid max-w-[1320px] gap-12 px-[var(--gutter)] pb-12 pt-16 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <span className="inline-flex items-center gap-3">
            <Mark size={34} mono="var(--color-paper)" />
            <span className="font-display text-[1.5rem] font-semibold tracking-[0.2em] [font-variant-numeric:lining-nums]">{brand.name.toUpperCase()}</span>
          </span>
          <p className="display mt-6 text-[1.7rem] leading-snug text-paper/90">{brand.tagline}</p>
          <p className="mt-5 text-[14px] leading-relaxed text-paper/70">
            Questions about an order or a custom piece? Write to{" "}
            <a className="link inline-block py-1 text-paper hover:text-ink" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
            . We reply within one working day.
          </p>
        </div>
        {COLS.map((col) => (
          <nav key={col.h} aria-label={col.h}>
            <p className="eyebrow !text-paper/55">{col.h}</p>
            <ul className="mt-4 grid gap-1 text-[15px]">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="draw inline-block py-1.5 text-paper/80 hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto max-w-[1320px] px-[var(--gutter)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paper/15 py-6 text-[12px] text-paper/60">
        <p>© {new Date().getFullYear()} {brand.legalName}, {brand.city}</p>
        <p>Secure payments by Razorpay · UPI · Cards · Netbanking</p>
        </div>
      </div>
    </footer>
  );
}
