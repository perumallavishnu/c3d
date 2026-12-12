import "server-only";
import { z } from "zod";
import type { Product, ProductVariant } from "@prisma/client";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { totalsFor, type Line } from "@/lib/pricing";

// A cart for shoppers who have not signed in yet, kept in a cookie.
// It only ever holds ids, quantities and text: prices always come from the database,
// so editing the cookie can at worst change what is in your own cart.

export const GUEST_CART_COOKIE = "c3d_cart";
export const GUEST_CART_MAX = 20;

const itemSchema = z.object({
  p: z.string().cuid(),
  v: z.string().cuid().nullable(),
  q: z.number().int().min(1).max(50),
  t: z.string().max(60).nullable(),
});
export type GuestItem = z.infer<typeof itemSchema>;

export function parseGuestCart(raw: string | undefined | null): GuestItem[] {
  if (!raw) return [];
  try {
    const data = z.array(itemSchema).max(GUEST_CART_MAX).safeParse(JSON.parse(raw));
    return data.success ? data.data : [];
  } catch {
    return [];
  }
}

export const serializeGuestCart = (items: GuestItem[]) => JSON.stringify(items.slice(0, GUEST_CART_MAX));

export const guestCookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 };

type WithVariants = Product & { variants: ProductVariant[] };

/** Same rules as the signed-in cart. Returns the cleaned text, or an error for the shopper. */
export function checkItem(product: WithVariants | null, variantId: string | null, personalization: string | null): { ok: true; text: string | null } | { ok: false; error: string } {
  if (!product || product.status !== "ACTIVE") return { ok: false, error: "This item is not available." };
  const active = product.variants.filter((v) => v.active);
  if (active.length > 0 && !active.some((v) => v.id === variantId)) return { ok: false, error: "Pick a size or colour." };
  if (active.length === 0 && variantId) return { ok: false, error: "Invalid option." };
  if (product.personalizable && !personalization) return { ok: false, error: `Add the ${product.personalizationLabel?.toLowerCase() ?? "text"}.` };
  return { ok: true, text: product.personalizable ? personalization!.slice(0, product.personalizationMax) : null };
}

/** Move a guest cart into the signed-in user's cart (called once, right after sign-in). */
export async function mergeGuestCart(userId: string, raw: string) {
  const items = parseGuestCart(raw);
  for (const it of items) {
    const product = await db.product.findUnique({ where: { id: it.p }, include: { variants: true } });
    const check = checkItem(product, it.v, it.t);
    if (!check.ok) continue;
    const existing = await db.cartItem.findFirst({ where: { userId, productId: it.p, variantId: it.v, personalization: check.text } });
    if (existing) {
      await db.cartItem.update({ where: { id: existing.id }, data: { quantity: Math.min(50, existing.quantity + it.q), selected: true } });
    } else if ((await db.cartItem.count({ where: { userId } })) < 40) {
      await db.cartItem.create({ data: { userId, productId: it.p, variantId: it.v, quantity: it.q, personalization: check.text } });
    }
  }
}

/** Price a guest cart the same way as a signed-in one (no coupon until sign-in). */
export async function priceGuestCart(items: GuestItem[]) {
  const [products, settings] = await Promise.all([
    db.product.findMany({ where: { id: { in: items.map((i) => i.p) } }, include: { variants: true } }),
    getSettings(),
  ]);
  const lines: Line[] = [];
  items.forEach((it, index) => {
    const p = products.find((x) => x.id === it.p);
    if (!p) return;
    const v = it.v ? p.variants.find((x) => x.id === it.v) ?? null : null;
    const unitPaise = v ? v.pricePaise : p.pricePaise;
    const stock = v ? v.stock : p.stock;
    let problem: string | null = null;
    if (p.status !== "ACTIVE" || (v && !v.active)) problem = "No longer available";
    else if (!p.madeToOrder && stock < it.q) problem = stock > 0 ? `Only ${stock} left` : "Out of stock";
    lines.push({
      cartItemId: `g${index}`,
      productId: p.id,
      variantId: v?.id ?? null,
      name: p.name,
      slug: p.slug,
      image: p.images[0] ?? null,
      variantLabel: v?.label ?? null,
      personalization: it.t,
      unitPaise,
      quantity: it.q,
      linePaise: unitPaise * it.q,
      selected: true,
      problem,
    });
  });
  const payable = lines.filter((l) => !l.problem);
  const goods = payable.reduce((sum, l) => sum + l.linePaise, 0);
  return { lines, payable, totals: totalsFor(goods, 0, settings, null, null), settings };
}
