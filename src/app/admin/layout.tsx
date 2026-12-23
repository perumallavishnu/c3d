import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TABS = [
  ["/admin", "Today"],
  ["/admin/orders", "Orders"],
  ["/admin/quotes", "Quotes"],
  ["/admin/messages", "Messages"],
  ["/admin/waitlist", "Waitlist"],
  ["/admin/reviews", "Reviews"],
  ["/admin/products", "Products"],
  ["/admin/sections", "Homepage"],
  ["/admin/banners", "Banners"],
  ["/admin/coupons", "Coupons"],
  ["/admin/categories", "Categories"],
  ["/admin/settings", "Settings"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // database role check; non-admins are sent home
  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-6 ">
      <nav className="-mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 md:mx-0 md:px-0" aria-label="Admin">
        {TABS.map(([href, label]) => (
          <Link key={href} href={href} className="shrink-0 rounded-t-lg px-3.5 py-2.5 text-sm font-semibold text-ink-2 hover:bg-paper-2 hover:text-ink">
            {label}
          </Link>
        ))}
      </nav>
      <div className="pt-8">{children}</div>
    </div>
  );
}
