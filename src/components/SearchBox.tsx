"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MagnifyingGlass, X, ArrowRight } from "@phosphor-icons/react";
import { ProductArt } from "@/components/ProductArt";
import { rupees } from "@/lib/money";

type Hit = { name: string; slug: string; category: string; categorySlug: string; image: string | null; price: number; from: boolean };
type Result = { products: Hit[]; categories: { name: string; slug: string }[] };

const POPULAR = ["Name plate", "Photo lamp", "Ganesha", "Keychain", "Planter", "Bookmark"];

/** Search right in the header: results appear while typing, Enter opens the full results page.
 *  Combobox pattern: arrow keys move through results, Escape closes. */
export function SearchBox({ className = "" }: { className?: string }) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-list`;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);

  // Debounced fetch; the previous request is cancelled when the text changes.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setRes(null); setLoading(false); return; }
    const ctl = new AbortController();
    setLoading(true);
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d: Result) => { setRes(d); setActive(-1); setLoading(false); })
        .catch(() => {});
    }, 160);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const term = q.trim();
  const options: { href: string; key: string }[] = term.length < 2
    ? POPULAR.map((p) => ({ href: `/search?q=${encodeURIComponent(p)}`, key: `pop-${p}` }))
    : [
        ...(res?.categories ?? []).map((c) => ({ href: `/shop/${c.slug}`, key: `cat-${c.slug}` })),
        ...(res?.products ?? []).map((p) => ({ href: `/p/${p.slug}`, key: `p-${p.slug}` })),
        { href: `/search?q=${encodeURIComponent(term)}`, key: "all" },
      ];

  const go = (href: string) => {
    setOpen(false);
    input.current?.blur();
    router.push(href);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    else if (e.key === "Escape") { setOpen(false); setActive(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && options[active]) go(options[active].href);
      else if (term.length >= 2) go(`/search?q=${encodeURIComponent(term)}`);
    }
  };

  const optId = (i: number) => `${id}-opt-${i}`;
  let i = -1;
  const optProps = (href: string) => {
    i += 1;
    const n = i;
    return {
      id: optId(n),
      role: "option" as const,
      "aria-selected": active === n,
      onMouseEnter: () => setActive(n),
      onClick: (e: React.MouseEvent) => { e.preventDefault(); go(href); },
      href,
      "data-no-transition": true,
    };
  };

  return (
    <div ref={box} className={`relative ${className}`}>
      <form role="search" action="/search" onSubmit={(e) => { e.preventDefault(); if (term.length >= 2) go(`/search?q=${encodeURIComponent(term)}`); }}>
        <label htmlFor={`${id}-q`} className="sr-only">Search products</label>
        <div className="flex h-11 items-center gap-2 rounded-full bg-paper-2 pl-4 pr-1.5 shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow focus-within:shadow-[inset_0_0_0_1.5px_var(--color-ink)]">
          <MagnifyingGlass size={18} aria-hidden="true" className="shrink-0 text-muted" />
          <input
            ref={input}
            id={`${id}-q`}
            name="q"
            type="search"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search name plates, lamps, idols"
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? optId(active) : undefined}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none focus-visible:outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {q ? (
            <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} className="grid h-8 w-8 place-items-center rounded-full hover:bg-line" aria-label="Clear search">
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      {open ? (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-[var(--radius-card)] border border-line bg-card shadow-[0_24px_48px_-24px_rgba(21,20,18,.35)]">
          <div id={listId} role="listbox" aria-label="Search suggestions" className="max-h-[min(70vh,520px)] overflow-y-auto py-2">
            {term.length < 2 ? (
              <>
                <p className="eyebrow px-4 pb-2 pt-2">Popular right now</p>
                <div className="flex flex-wrap gap-2 px-4 pb-3">
                  {POPULAR.map((p) => {
                    const href = `/search?q=${encodeURIComponent(p)}`;
                    const props = optProps(href);
                    return (
                      <a key={p} {...props} className={`chip !min-h-9 ${props["aria-selected"] ? "!shadow-[inset_0_0_0_1px_var(--color-ink)]" : ""}`}>
                        {p}
                      </a>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                {(res?.categories ?? []).map((c) => {
                  const props = optProps(`/shop/${c.slug}`);
                  return (
                    <a key={c.slug} {...props} className={`flex items-center justify-between gap-3 px-4 py-2.5 text-[15px] ${props["aria-selected"] ? "bg-paper-2" : ""}`}>
                      <span>All <strong className="font-bold">{c.name.toLowerCase()}</strong></span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  );
                })}
                {(res?.products ?? []).map((p) => {
                  const props = optProps(`/p/${p.slug}`);
                  return (
                    <a key={p.slug} {...props} className={`flex items-center gap-3 px-4 py-2 ${props["aria-selected"] ? "bg-paper-2" : ""}`}>
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[4px] bg-paper-2">
                        {p.image ? <Image src={p.image} alt="" fill sizes="48px" className="object-cover" /> : <ProductArt category={p.categorySlug} slug={p.slug} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-bold">{p.name}</span>
                        <span className="block text-[13px] text-muted">{p.category}</span>
                      </span>
                      <span className="num shrink-0 text-[14px]">{p.from ? <span className="mr-1 text-[11px] text-muted">from</span> : null}{rupees(p.price)}</span>
                    </a>
                  );
                })}
                {res && !loading && res.products.length === 0 && res.categories.length === 0 ? (
                  <p className="px-4 py-3 text-[14px] text-muted">
                    Nothing for “{term}” yet. We make custom pieces too: <a className="link text-ink" href="/custom">ask for a quote</a>.
                  </p>
                ) : null}
                {(() => {
                  const props = optProps(`/search?q=${encodeURIComponent(term)}`);
                  return (
                    <a {...props} className={`mt-1 flex items-center justify-between border-t border-line px-4 py-3 text-[14px] font-bold ${props["aria-selected"] ? "bg-paper-2" : ""}`}>
                      {loading ? "Searching…" : `See all results for “${term}”`}
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  );
                })()}
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
