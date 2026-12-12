import "server-only";
import type { Coupon, StoreSetting } from "@prisma/client";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";

// Every price on the site is calculated HERE, on the server, from database values.
// The browser only ever sends product ids, quantities and a coupon code. It can never send a price.

export type Line = {
  cartItemId: string;
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  image: string | null;
  variantLabel: string | null;
  personalization: string | null;
  unitPaise: number;
  quantity: number;
  linePaise: number;
  selected: boolean;
  problem: string | null;
};

export type Totals = {
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  servicePaise: number;
  totalPaise: number;
  taxIncludedPaise: number;
  couponCode: string | null;
  couponError: string | null;
};

export function couponDiscount(c: Coupon | null, subtotal: number, now = new Date()): { off: number; error: string | null } {
  if (!c) return { off: 0, error: null };
  if (!c.active) return { off: 0, error: "This code is not active." };
  if (c.startsAt && c.startsAt > now) return { off: 0, error: "This code is not live yet." };
  if (c.endsAt && c.endsAt < now) return { off: 0, error: "This code has expired." };
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { off: 0, error: "This code has been fully used." };
  if (subtotal < c.minOrderPaise) return { off: 0, error: `Add items worth ₹${(c.minOrderPaise - subtotal) / 100} more to use this code.` };
  let off = 0;
  if (c.percentOff) off = Math.round((subtotal * Math.min(c.percentOff, 90)) / 10000) * 100; // whole rupees
  else if (c.flatOffPaise) off = c.flatOffPaise;
  return { off: Math.min(off, subtotal), error: null };
}

export function totalsFor(goodsPaise: number, discountPaise: number, s: StoreSetting, couponCode: string | null, couponError: string | null): Totals {
  const afterDiscount = goodsPaise - discountPaise;
  const shippingPaise = goodsPaise === 0 ? 0 : afterDiscount >= s.freeShippingOverPaise ? 0 : s.shippingPaise;
  const base = afterDiscount + shippingPaise;
  const servicePaise = base === 0 ? 0 : Math.max(s.serviceMinPaise, Math.round((base * s.servicePercent) / 10000) * 100); // whole rupees
  const totalPaise = base + servicePaise;
  const taxIncludedPaise = s.gstin ? Math.round((base * s.gstPercent) / (100 + s.gstPercent)) : 0;
  return { subtotalPaise: goodsPaise, discountPaise, shippingPaise, servicePaise, totalPaise, taxIncludedPaise, couponCode, couponError };
}

export async function priceCart(userId: string, couponCode?: string | null) {
  const [items, settings] = await Promise.all([
    db.cartItem.findMany({
      where: { userId },
      include: { product: true, variant: true },
      orderBy: { createdAt: "asc" },
    }),
    getSettings(),
  ]);

  const lines: Line[] = items.map((it) => {
    const p = it.product;
    const v = it.variant;
    const unitPaise = v ? v.pricePaise : p.pricePaise;
    const stock = v ? v.stock : p.stock;
    let problem: string | null = null;
    if (p.status !== "ACTIVE" || (v && !v.active)) problem = "No longer available";
    else if (!p.madeToOrder && stock < it.quantity) problem = stock > 0 ? `Only ${stock} left` : "Out of stock";
    return {
      cartItemId: it.id,
      productId: p.id,
      variantId: v?.id ?? null,
      name: p.name,
      slug: p.slug,
      image: p.images[0] ?? null,
      variantLabel: v?.label ?? null,
      personalization: it.personalization,
      unitPaise,
      quantity: it.quantity,
      linePaise: unitPaise * it.quantity,
      selected: it.selected,
      problem,
    };
  });

  const payable = lines.filter((l) => l.selected && !l.problem);
  const goods = payable.reduce((sum, l) => sum + l.linePaise, 0);

  let coupon: Coupon | null = null;
  let couponErr: string | null = null;
  const code = couponCode?.trim().toUpperCase() || null;
  if (code) {
    coupon = await db.coupon.findUnique({ where: { code } });
    if (!coupon) couponErr = "That code does not exist.";
  }
  const { off, error } = couponDiscount(coupon, goods);
  const totals = totalsFor(goods, off, settings, coupon && !error ? coupon.code : null, couponErr ?? error);

  return { lines, payable, totals, settings };
}
