"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/custom", label: "Custom orders" },
  { href: "/about", label: "About us" },
  { href: "/legal/shipping", label: "Delivery" },
];

/** Main nav. The current section keeps its hairline underline. */
export function NavLinks({ admin, variant }: { admin: boolean; variant: "desktop" | "mobile" }) {
  const path = usePathname();
  const links = admin ? [...LINKS, { href: "/admin", label: "Admin" }] : LINKS;
  const current = (href: string) => (path === href || path.startsWith(href + "/") ? "page" : undefined);
  if (variant === "mobile") {
    return (
      <nav aria-label="Main" className="flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2.5 [scrollbar-width:none] md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={current(l.href)} className="chip shrink-0">
            {l.label}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Main" className="hidden items-center gap-8 text-[12.5px] font-semibold uppercase tracking-[0.14em] md:flex">
      {links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={current(l.href)} className={`draw ${l.href === "/admin" ? "text-accent" : ""}`}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
