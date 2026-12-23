// Tiny in-memory limiter for cheap, high-frequency endpoints (search-as-you-type), where a database
// write per keystroke would cost more than the request. Per server instance; resets on restart.
const hits = new Map<string, { n: number; reset: number }>();

export function memLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  h.n += 1;
  return h.n <= limit;
}
