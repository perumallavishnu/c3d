"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/admin", "Today"],
  ["/admin/orders", "Orders"],
  ["/admin/payments", "Payments"],
  ["/admin/customers", "Customers"],
  ["/admin/quotes", "Quotes"],
  ["/admin/messages", "Messages"],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/sections", "Homepage"],
  ["/admin/banners", "Banners"],
  ["/admin/coupons", "Coupons"],
  ["/admin/reviews", "Reviews"],
  ["/admin/waitlist", "Waitlist"],
  ["/admin/activity", "Activity"],
  ["/admin/settings", "Settings"],
] as const;

export function AdminTabs({ badges }: { badges: Partial<Record<string, number>> }) {
  const path = usePathname();
  return (
    <nav className="no-print -mx-[var(--gutter)] flex gap-1 overflow-x-auto border-b border-line px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:px-0" aria-label="Admin">
      {TABS.map(([href, label]) => {
        const current = href === "/admin" ? path === "/admin" : path.startsWith(href);
        const n = badges[href];
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={`relative flex shrink-0 items-center gap-1.5 px-3 py-3 text-sm font-semibold transition-colors ${current ? "text-ink after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:bg-ink" : "text-muted hover:text-ink"}`}
          >
            {label}
            {n ? <span className="num grid min-w-5 place-items-center rounded-full bg-tape px-1.5 text-[11px] font-bold text-ink">{n}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
