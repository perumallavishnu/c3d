"use server";

import { z } from "zod";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { rateLimit } from "@/lib/ratelimit";
import { GUEST_CART_COOKIE, GUEST_CART_MAX, checkItem, guestCookieOptions, parseGuestCart, serializeGuestCart } from "@/lib/guest-cart";

const addSchema = z.object({
  productId: z.string().cuid(),
  variantId: z.string().cuid().nullable(),
  quantity: z.number().int().min(1).max(50),
  personalization: z.string().trim().max(60).nullable(),
});

export type CartResult = { ok: boolean; error?: string };

async function clientKey() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
}

async function readGuest() {
  const jar = await cookies();
  return { jar, items: parseGuestCart(jar.get(GUEST_CART_COOKIE)?.value) };
}

/** Works signed in (database cart) and signed out (cookie cart, merged at sign-in). */
export async function addToCart(input: z.infer<typeof addSchema>): Promise<CartResult> {
  const user = await getUser();
  if (!(await rateLimit(user ? `cart:${user.id}` : `cart:ip:${await clientKey()}`, 60, 60))) return { ok: false, error: "Slow down a little and try again." };

  const parsed = addSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid item." };
  const { productId, variantId, quantity, personalization } = parsed.data;

  const product = await db.product.findUnique({ where: { id: productId }, include: { variants: true } });
  const check = checkItem(product, variantId, personalization);
  if (!check.ok) return { ok: false, error: check.error };
  const text = check.text;

  if (!user) {
    const { jar, items } = await readGuest();
    const same = items.find((i) => i.p === productId && i.v === variantId && i.t === text);
    if (same) same.q = Math.min(50, same.q + quantity);
    else if (items.length >= GUEST_CART_MAX) return { ok: false, error: "Your cart is full. Sign in to save more." };
    else items.push({ p: productId, v: variantId, q: quantity, t: text });
    jar.set(GUEST_CART_COOKIE, serializeGuestCart(items), guestCookieOptions);
    revalidatePath("/cart");
    return { ok: true };
  }

  const existing = await db.cartItem.findFirst({ where: { userId: user.id, productId, variantId, personalization: text } });
  if (existing) {
    await db.cartItem.update({ where: { id: existing.id }, data: { quantity: Math.min(50, existing.quantity + quantity), selected: true } });
  } else {
    const n = await db.cartItem.count({ where: { userId: user.id } });
    if (n >= 40) return { ok: false, error: "Your cart is full." };
    await db.cartItem.create({ data: { userId: user.id, productId, variantId, quantity, personalization: text } });
  }
  revalidatePath("/cart");
  return { ok: true };
}

// Guest line ids look like "g3" (index into the cookie list).
const guestIndex = (id: string) => (/^g\d{1,2}$/.test(id) ? Number(id.slice(1)) : null);

async function own(itemId: string) {
  const user = await getUser();
  if (!user) throw new Error("Sign in");
  const item = await db.cartItem.findFirst({ where: { id: itemId, userId: user.id } });
  if (!item) throw new Error("Not found");
  return item;
}

export async function setQuantity(itemId: string, quantity: number) {
  const q = Math.max(1, Math.min(50, Math.floor(Number(quantity) || 1)));
  const gi = guestIndex(itemId);
  if (gi !== null) {
    const { jar, items } = await readGuest();
    if (items[gi]) {
      items[gi].q = q;
      jar.set(GUEST_CART_COOKIE, serializeGuestCart(items), guestCookieOptions);
    }
  } else {
    const item = await own(itemId);
    await db.cartItem.update({ where: { id: item.id }, data: { quantity: q } });
  }
  revalidatePath("/cart");
}

export async function setSelected(itemId: string, selected: boolean) {
  const item = await own(itemId);
  await db.cartItem.update({ where: { id: item.id }, data: { selected: Boolean(selected) } });
  revalidatePath("/cart");
}

export async function selectAll(selected: boolean) {
  const user = await getUser();
  if (!user) return;
  await db.cartItem.updateMany({ where: { userId: user.id }, data: { selected: Boolean(selected) } });
  revalidatePath("/cart");
}

export async function removeItem(itemId: string) {
  const gi = guestIndex(itemId);
  if (gi !== null) {
    const { jar, items } = await readGuest();
    items.splice(gi, 1);
    if (items.length) jar.set(GUEST_CART_COOKIE, serializeGuestCart(items), guestCookieOptions);
    else jar.delete(GUEST_CART_COOKIE);
  } else {
    const item = await own(itemId);
    await db.cartItem.delete({ where: { id: item.id } });
  }
  revalidatePath("/cart");
}
