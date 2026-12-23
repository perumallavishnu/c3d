"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaretDown, List, X, ArrowRight, Gift, UploadSimple } from "@phosphor-icons/react";
import { ProductArt } from "@/components/ProductArt";

export type MenuCategory = { name: string; slug: string; blurb: string | null; count: number; sample: string | null };

const PAGES = [
  { href: "/gifts", label: "Gifts" },
  { href: "/custom", label: "Custom orders" },
  { href: "/about", label: "About us" },
];

const isCurrent = (path: string, href: string) => (path === href || path.startsWith(href + "/") ? "page" : undefined);

/** Desktop nav: Shop opens a panel with every category, then Gifts, Custom and About. */
export function NavLinks({ admin, cats }: { admin: boolean; cats: MenuCategory[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: PointerEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  // Hover opens after a short pause and closes after a longer one, so a diagonal mouse path does not flicker it.
  const hover = (v: boolean) => {
    if (!matchMedia("(hover: hover)").matches) return;
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(v), v ? 120 : 220);
  };

  const pages = admin ? [...PAGES, { href: "/admin", label: "Admin" }] : PAGES;

  return (
    <nav aria-label="Main" className="hidden items-center gap-5 whitespace-nowrap text-[12.5px] font-bold uppercase tracking-[0.14em] lg:flex xl:gap-7">
      <div ref={wrap} onPointerEnter={() => hover(true)} onPointerLeave={() => hover(false)}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="shop-menu"
          onClick={() => setOpen((v) => !v)}
          className="draw inline-flex items-center gap-1.5 uppercase"
          aria-current={isCurrent(path, "/shop")}
        >
          Shop <CaretDown size={12} weight="bold" aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
        <div
          id="shop-menu"
          hidden={!open}
          className="absolute inset-x-0 top-full z-40 border-b border-line bg-paper normal-case tracking-normal shadow-[0_30px_60px_-40px_rgba(21,20,18,.45)]"
        >
          <div className="mx-auto grid max-w-[1320px] grid-cols-[1fr_300px] gap-10 px-[var(--gutter)] py-8">
            <div>
              <div className="flex items-baseline justify-between">
                <p className="eyebrow">Shop by category</p>
                <Link href="/shop" className="draw text-[13px] font-bold">All {cats.reduce((n, c) => n + c.count, 0)} designs</Link>
              </div>
              <ul className="mt-4 grid grid-flow-dense grid-cols-2 gap-x-6 xl:grid-cols-3">
                {cats.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/shop/${c.slug}`} className="group flex items-center gap-3 rounded-[var(--radius-card)] p-2.5 hover:bg-paper-2">
                      <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[4px] bg-paper-2 group-hover:bg-card">
                        <ProductArt category={c.slug} slug={c.sample ?? undefined} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-bold">{c.name}</span>
                        <span className="block truncate text-[13px] text-muted">{c.blurb}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-start gap-3">
              <Link href="/gifts" className="group relative block overflow-hidden rounded-[var(--radius-card)] bg-kraft-soft p-5">
                <span className="tape absolute right-3 top-3">Gift ready</span>
                <Gift size={26} weight="light" aria-hidden="true" />
                <span className="display mt-6 block text-[1.6rem] leading-none">Gifts</span>
                <span className="mt-2 block text-[14px] text-ink-2">Photo lamps, god photos, idols and name gifts, packed to give.</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-bold">Shop gifts <ArrowRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
              </Link>
              <Link href="/custom" className="group flex items-center gap-3 rounded-[var(--radius-card)] border border-line p-4 hover:border-ink">
                <UploadSimple size={22} weight="light" aria-hidden="true" />
                <span className="text-[14px]"><strong className="block">Make it custom</strong><span className="text-muted">Send a file or an idea</span></span>
              </Link>
            </div>
          </div>
        </div>
      </div>
      {pages.map((l) => (
        <Link key={l.href} href={l.href} aria-current={isCurrent(path, l.href)} className={`draw ${l.href === "/admin" ? "text-accent" : ""} ${l.href === "/about" ? "hidden xl:inline" : ""}`}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

/** Phone and tablet menu: a drawer from the left with every category and page. */
export function MobileMenu({ admin, cats, signedIn }: { admin: boolean; cats: MenuCategory[]; signedIn: boolean }) {
  const path = usePathname();
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { dlg.current?.close(); }, [path]);

  const pages = [
    ...PAGES,
    { href: "/legal/shipping", label: "Delivery" },
    { href: "/track", label: "Track your order" },
    { href: "/help", label: "Help and FAQ" },
    { href: signedIn ? "/account" : "/login", label: signedIn ? "Your account" : "Sign in" },
    ...(admin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <>
      <button type="button" onClick={() => dlg.current?.showModal()} className="-ml-2 grid h-11 w-11 place-items-center lg:hidden" aria-label="Open menu">
        <List size={24} aria-hidden="true" />
      </button>
      <dialog
        ref={dlg}
        aria-label="Menu"
        onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}
        className="drawer m-0 h-dvh max-h-none w-[min(88vw,380px)] max-w-none bg-paper p-0 text-ink"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <p className="eyebrow">Menu</p>
            <button type="button" onClick={() => dlg.current?.close()} className="-mr-2 grid h-11 w-11 place-items-center" aria-label="Close menu">
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-4">
            <Link href="/shop" className="flex items-center justify-between py-3 text-[17px] font-bold">
              Shop everything <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <ul className="grid grid-cols-2 gap-2 pb-4">
              {cats.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop/${c.slug}`} aria-current={isCurrent(path, `/shop/${c.slug}`)} className="flex h-full min-h-14 items-center gap-2 rounded-[var(--radius-card)] bg-card p-2 text-[14px] font-bold shadow-[inset_0_0_0_1px_var(--color-line)] aria-[current=page]:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
                    <span className="relative h-10 w-9 shrink-0 overflow-hidden rounded-[3px] bg-paper-2"><ProductArt category={c.slug} slug={c.sample ?? undefined} /></span>
                    <span className="leading-tight">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="border-t border-line">
              {pages.map((l) => (
                <li key={l.href} className="border-b border-line">
                  <Link href={l.href} aria-current={isCurrent(path, l.href)} className="flex items-center justify-between py-3.5 text-[16px] aria-[current=page]:font-bold">
                    {l.label}
                    {l.href === "/gifts" ? <span className="tape">New</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
