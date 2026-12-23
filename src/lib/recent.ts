// Recent searches and recently viewed products, kept in this browser only (localStorage).
// Nothing here is sent to the server, so it needs no consent and works signed out.

export type RecentProduct = { name: string; slug: string; category: string; categorySlug: string; image: string | null; price: number; from: boolean };
type Store = { terms: string[]; products: RecentProduct[] };

const KEY = "c3d_recent_v1";
const MAX_TERMS = 6;
const MAX_PRODUCTS = 8;
export const RECENT_EVENT = "c3d:recent";

function read(): Store {
  if (typeof window === "undefined") return { terms: [], products: [] };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Store>;
    return {
      terms: Array.isArray(s.terms) ? s.terms.filter((t) => typeof t === "string").slice(0, MAX_TERMS) : [],
      products: Array.isArray(s.products) ? s.products.filter((p) => p && typeof p.slug === "string").slice(0, MAX_PRODUCTS) : [],
    };
  } catch {
    return { terms: [], products: [] };
  }
}

function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    window.dispatchEvent(new Event(RECENT_EVENT));
  } catch {
    /* private mode or full storage: recent items are a nicety, skip silently */
  }
}

export const getRecent = read;

export function addRecentTerm(term: string) {
  const t = term.trim().replace(/\s+/g, " ").slice(0, 60);
  if (t.length < 2) return;
  const s = read();
  write({ ...s, terms: [t, ...s.terms.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, MAX_TERMS) });
}

export function removeRecentTerm(term: string) {
  const s = read();
  write({ ...s, terms: s.terms.filter((x) => x !== term) });
}

export function addRecentProduct(p: RecentProduct) {
  const s = read();
  write({ ...s, products: [p, ...s.products.filter((x) => x.slug !== p.slug)].slice(0, MAX_PRODUCTS) });
}

export function clearRecent() {
  write({ terms: [], products: [] });
}
