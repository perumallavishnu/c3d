"use client";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MagnifyingGlass, X, ArrowRight, ClockCounterClockwise, TrendUp, ArrowUpLeft } from "@phosphor-icons/react";
import { ProductArt } from "@/components/ProductArt";
import { rupees } from "@/lib/money";
import { RECENT_EVENT, addRecentProduct, addRecentTerm, clearRecent, getRecent, removeRecentTerm, type RecentProduct } from "@/lib/recent";

type Hit = RecentProduct;
type Result = { products: Hit[]; categories: { name: string; slug: string }[] };

const POPULAR = ["Name plate", "Photo lamp", "Ganesha idol", "Bike keychain", "Planter", "Bookmark"];

/** Bold the part of a name that matches what was typed. */
function Mark({ text, term }: { text: string; term: string }) {
  const at = term ? text.toLowerCase().indexOf(term.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-bold">{text.slice(at, at + term.length)}</strong>
      {text.slice(at + term.length)}
    </>
  );
}

/** Search right in the header. Results appear while typing, Enter opens the full results page.
 *  Before typing it lists recent searches, recently viewed products and popular searches.
 *  Combobox pattern: arrow keys move through the list, Escape closes. */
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
  const [recent, setRecent] = useState<{ terms: string[]; products: RecentProduct[] }>({ terms: [], products: [] });

  useEffect(() => {
    const sync = () => setRecent(getRecent());
    sync();
    window.addEventListener(RECENT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(RECENT_EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);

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
  const typing = term.length >= 2;
  const recentTerms = typing ? recent.terms.filter((t) => t.toLowerCase().startsWith(term.toLowerCase()) && t.toLowerCase() !== term.toLowerCase()).slice(0, 3) : recent.terms;
  const recentProducts = typing ? [] : recent.products.slice(0, 4);
  const popular = typing ? [] : POPULAR.filter((p) => !recent.terms.some((t) => t.toLowerCase() === p.toLowerCase()));

  type Opt = { key: string; href: string; term?: string; product?: Hit };
  const searchHref = (t: string) => `/search?q=${encodeURIComponent(t)}`;
  const options: Opt[] = [
    ...recentTerms.map((t) => ({ key: `r-${t}`, href: searchHref(t), term: t })),
    ...recentProducts.map((p) => ({ key: `rv-${p.slug}`, href: `/p/${p.slug}`, product: p })),
    ...popular.map((t) => ({ key: `pop-${t}`, href: searchHref(t), term: t })),
    ...(typing ? (res?.categories ?? []).map((c) => ({ key: `cat-${c.slug}`, href: `/shop/${c.slug}` })) : []),
    ...(typing ? (res?.products ?? []).map((p) => ({ key: `p-${p.slug}`, href: `/p/${p.slug}`, product: p })) : []),
    ...(typing ? [{ key: "all", href: searchHref(term), term }] : []),
  ];
  const indexOf = (key: string) => options.findIndex((o) => o.key === key);

  const go = (o: Opt) => {
    if (o.term) addRecentTerm(o.term);
    if (o.product) addRecentProduct(o.product);
    setOpen(false);
    setActive(-1);
    input.current?.blur();
    router.push(o.href);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, options.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    else if (e.key === "Escape") { setOpen(false); setActive(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && options[active]) go(options[active]);
      else if (typing) go({ key: "all", href: searchHref(term), term });
    }
  };

  const optId = (n: number) => `${id}-opt-${n}`;
  const row = (key: string) => {
    const n = indexOf(key);
    const o = options[n];
    return {
      id: optId(n),
      role: "option" as const,
      "aria-selected": active === n,
      onMouseEnter: () => setActive(n),
      onClick: (e: React.MouseEvent) => { e.preventDefault(); go(o); },
      href: o.href,
      "data-no-transition": true,
      className: `flex min-h-11 items-center gap-3 px-4 py-2 text-[15px] ${active === n ? "bg-paper-2" : ""}`,
    };
  };

  const productRow = (key: string, p: Hit) => (
    <a key={key} {...row(key)}>
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[4px] bg-paper-2">
        {p.image ? <Image src={p.image} alt="" fill sizes="44px" className="object-cover" /> : <ProductArt category={p.categorySlug} slug={p.slug} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate"><Mark text={p.name} term={typing ? term : ""} /></span>
        <span className="block text-[13px] text-muted">{p.category}</span>
      </span>
      <span className="num shrink-0 text-[14px]">{p.from ? <span className="mr-1 text-[11px] text-muted">from</span> : null}{rupees(p.price)}</span>
    </a>
  );

  const Heading = ({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) => (
    <div role="presentation" className="flex items-center justify-between px-4 pb-1 pt-3">
      <p className="eyebrow">{children}</p>
      {action}
    </div>
  );

  const empty = typing && res && !loading && res.products.length === 0 && res.categories.length === 0;

  return (
    <div ref={box} className={`relative ${className}`}>
      <form role="search" action="/search" onSubmit={(e) => { e.preventDefault(); if (typing) go({ key: "all", href: searchHref(term), term }); }}>
        <label htmlFor={`${id}-q`} className="sr-only">Search products</label>
        <div className={`flex h-11 items-center gap-2 rounded-full pl-4 pr-1.5 shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors duration-200 ${open ? "bg-card" : "bg-paper-2"}`}>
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
            onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? optId(active) : undefined}
            className="search-input h-full min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {q ? (
            <button type="button" onClick={() => { setQ(""); input.current?.focus(); }} className="grid h-8 w-8 place-items-center rounded-full hover:bg-line" aria-label="Clear search">
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      {open && options.length + (empty ? 1 : 0) > 0 ? (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-[var(--radius-card)] border border-line bg-card shadow-[0_24px_48px_-24px_rgba(21,20,18,.35)]">
          <div id={listId} role="listbox" aria-label="Search suggestions" className="max-h-[min(70vh,540px)] overflow-y-auto pb-2">
            {recentTerms.length ? (
              <>
                <Heading
                  action={!typing ? (
                    <button type="button" onClick={() => { clearRecent(); input.current?.focus(); }} className="text-[13px] text-muted underline-offset-2 hover:text-ink hover:underline">
                      Clear history
                    </button>
                  ) : undefined}
                >
                  Recent searches
                </Heading>
                {recentTerms.map((t) => {
                  const key = `r-${t}`;
                  return (
                    <div key={key} className="group relative">
                      <a {...row(key)}>
                        <ClockCounterClockwise size={17} aria-hidden="true" className="shrink-0 text-muted" />
                        <span className="min-w-0 flex-1 truncate">{t}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => { removeRecentTerm(t); input.current?.focus(); }}
                        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-line hover:text-ink"
                        aria-label={`Remove ${t} from recent searches`}
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </>
            ) : null}

            {recentProducts.length ? (
              <>
                <Heading>Recently viewed</Heading>
                {recentProducts.map((p) => productRow(`rv-${p.slug}`, p))}
              </>
            ) : null}

            {popular.length ? (
              <>
                <Heading>Popular right now</Heading>
                {popular.map((t) => {
                  const key = `pop-${t}`;
                  return (
                    <a key={key} {...row(key)}>
                      <TrendUp size={17} aria-hidden="true" className="shrink-0 text-muted" />
                      <span className="min-w-0 flex-1 truncate">{t}</span>
                      <ArrowUpLeft size={14} aria-hidden="true" className="shrink-0 text-muted" />
                    </a>
                  );
                })}
              </>
            ) : null}

            {typing ? (
              <>
                {(res?.categories ?? []).length ? <Heading>Categories</Heading> : null}
                {(res?.categories ?? []).map((c) => {
                  const key = `cat-${c.slug}`;
                  return (
                    <a key={key} {...row(key)}>
                      <span className="min-w-0 flex-1">All <Mark text={c.name.toLowerCase()} term={term} /></span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  );
                })}
                {(res?.products ?? []).length ? <Heading>Products</Heading> : null}
                {(res?.products ?? []).map((p) => (
                  <Fragment key={p.slug}>{productRow(`p-${p.slug}`, p)}</Fragment>
                ))}
                {empty ? (
                  <p className="px-4 py-3 text-[14px] text-muted">
                    Nothing for “{term}” yet. We make custom pieces too: <a className="link text-ink" href="/custom">ask for a quote</a>.
                  </p>
                ) : null}
                {(() => {
                  const r = row("all");
                  return (
                    <a {...r} className={`${r.className} mt-1 justify-between border-t border-line font-bold`}>
                      {loading ? "Searching…" : `See all results for “${term}”`}
                      <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  );
                })()}
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
