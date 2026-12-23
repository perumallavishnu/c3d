"use server";

// Every function here starts with assertAdmin(): the role is read from the database on each call,
// so hiding the admin link is not the protection; this is.

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { assertAdmin } from "@/lib/session";
import { toPaise } from "@/lib/money";
import { putFile, publicUrl, sniffImage } from "@/lib/storage";
import { sendEmail } from "@/lib/email/send";
import { ShippedEmail, DeliveredEmail, OrderCancelledEmail, QuoteReadyEmail } from "@/lib/email/templates";
import type { OrderStatus, ProductStatus } from "@prisma/client";
import { brand } from "@/lib/brand";
import { logAdmin } from "@/lib/security";

export type AdminState = { error?: string; ok?: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const optDate = (f: FormData, k: string) => {
  const v = str(f, k);
  return v ? new Date(v) : null;
};

function refreshStore() {
  revalidatePath("/", "layout");
}

async function uploadImages(files: File[]): Promise<string[]> {
  const urls: string[] = [];
  for (const file of files.slice(0, 8)) {
    if (!file.size) continue;
    if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} is over 5 MB`);
    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = sniffImage(bytes);
    if (!kind) throw new Error(`${file.name} is not a JPG, PNG or WebP`);
    urls.push(publicUrl(await putFile("public", kind.ext, bytes, kind.type)));
  }
  return urls;
}

// ---------------- Products ----------------

const variantLine = /^(.+?)\s*[|:]\s*(\d+(?:\.\d{1,2})?)\s*(?:[|:]\s*(\d+))?$/;

/** Variants are typed one per line: "Small 10 cm | 349 | 5" (label | price | stock). */
function parseVariants(text: string) {
  const out: { label: string; pricePaise: number; stock: number }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const m = variantLine.exec(line);
    if (!m) throw new Error(`Variant line not understood: "${line}". Use: Label | price | stock`);
    out.push({ label: m[1].slice(0, 60), pricePaise: Math.round(Number(m[2]) * 100), stock: m[3] ? Number(m[3]) : 0 });
  }
  return out.slice(0, 30);
}

export async function saveProduct(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "saveProduct", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  try {
    const id = str(form, "id") || null;
    const name = str(form, "name");
    const pricePaise = toPaise(form.get("price"));
    const comparePaise = str(form, "compare") ? toPaise(form.get("compare")) : null;
    const categoryId = str(form, "categoryId");
    if (name.length < 2) return { error: "Name is required." };
    if (pricePaise == null || pricePaise < 100) return { error: "Price must be at least ₹1." };
    if (!categoryId) return { error: "Pick a category." };
    const status = z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).parse(str(form, "status") || "DRAFT") as ProductStatus;

    const keep = form.getAll("keepImage").map(String).filter((u) => u.startsWith("/api/files/public/") || u.startsWith("https://"));
    const added = await uploadImages(form.getAll("images").filter((f): f is File => f instanceof File));
    const images = [...keep, ...added].slice(0, 8);
    const variants = parseVariants(str(form, "variants"));

    const data = {
      name: name.slice(0, 100),
      description: str(form, "description").slice(0, 4000),
      categoryId,
      pricePaise,
      comparePaise: comparePaise && comparePaise > pricePaise ? comparePaise : null,
      status,
      stock: Math.max(0, Number(str(form, "stock")) || 0),
      madeToOrder: form.get("madeToOrder") === "on",
      leadDays: Math.max(0, Math.min(60, Number(str(form, "leadDays")) || 3)),
      personalizable: form.get("personalizable") === "on",
      personalizationLabel: str(form, "personalizationLabel") || null,
      personalizationMax: Math.max(1, Math.min(60, Number(str(form, "personalizationMax")) || 20)),
      material: str(form, "material") || "PLA",
      weightGrams: Math.max(1, Number(str(form, "weightGrams")) || 100),
      featured: form.get("featured") === "on",
      images,
    };

    let productId = id;
    if (id) {
      await db.product.update({ where: { id }, data });
    } else {
      let slug = slugify(name) || "item";
      if (await db.product.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
      productId = (await db.product.create({ data: { ...data, slug } })).id;
    }
    // Sync variants by label: removed labels are deleted (their cart rows cascade), others updated or created.
    await db.productVariant.deleteMany({ where: { productId: productId!, label: { notIn: variants.map((v) => v.label) } } });
    for (const [i, v] of variants.entries()) {
      const res = await db.productVariant.updateMany({ where: { productId: productId!, label: v.label }, data: { pricePaise: v.pricePaise, stock: v.stock, sortOrder: i, active: true } });
      if (res.count === 0) await db.productVariant.create({ data: { productId: productId!, ...v, sortOrder: i } });
    }
    refreshStore();
    if (!id) redirect(`/admin/products/${productId}?saved=1`);
    return { ok: "Saved." };
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")) throw e;
    return { error: (e as Error).message };
  }
}

export async function setProductStatus(id: string, status: ProductStatus) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "setProductStatus", id, String(status));
  await db.product.update({ where: { id }, data: { status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).parse(status) } });
  refreshStore();
}

export async function deleteProduct(id: string) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "deleteProduct", id, null);
  const used = await db.orderItem.count({ where: { productId: id } });
  // Products with past orders are archived, not deleted, so invoices stay intact.
  if (used > 0) await db.product.update({ where: { id }, data: { status: "ARCHIVED" } });
  else await db.product.delete({ where: { id } });
  refreshStore();
  redirect("/admin/products");
}

// ---------------- Categories ----------------

export async function saveCategory(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "saveCategory", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  const id = str(form, "id");
  const name = str(form, "name");
  if (name.length < 2) return { error: "Name is required." };
  const data = { name, blurb: str(form, "blurb") || null, sortOrder: Number(str(form, "sortOrder")) || 0, visible: form.get("visible") === "on" };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data: { ...data, slug: slugify(name) } });
  refreshStore();
  return { ok: "Saved." };
}

export async function toggleCategory(id: string, visible: boolean) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "toggleCategory", id, String(visible));
  await db.category.update({ where: { id }, data: { visible } });
  refreshStore();
}

// ---------------- Homepage sections ----------------

export async function saveSection(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "saveSection", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  const id = str(form, "id");
  const title = str(form, "title");
  if (title.length < 2) return { error: "Title is required." };
  const kind = str(form, "kind") === "CATEGORY" ? "CATEGORY" : "HANDPICKED";
  const productIds = form.getAll("productIds").map(String);
  const data = {
    title,
    subtitle: str(form, "subtitle") || null,
    kind: kind as "CATEGORY" | "HANDPICKED",
    categoryId: kind === "CATEGORY" ? str(form, "categoryId") || null : null,
    visible: form.get("visible") === "on",
    sortOrder: Number(str(form, "sortOrder")) || 0,
    startsAt: optDate(form, "startsAt"),
    endsAt: optDate(form, "endsAt"),
  };
  const section = id ? await db.section.update({ where: { id }, data }) : await db.section.create({ data });
  await db.sectionProduct.deleteMany({ where: { sectionId: section.id } });
  if (kind === "HANDPICKED" && productIds.length) {
    await db.sectionProduct.createMany({ data: productIds.slice(0, 24).map((productId, i) => ({ sectionId: section.id, productId, sortOrder: i })) });
  }
  refreshStore();
  return { ok: "Saved." };
}

export async function toggleSection(id: string, visible: boolean) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "toggleSection", id, String(visible));
  await db.section.update({ where: { id }, data: { visible } });
  refreshStore();
}

export async function deleteSection(id: string) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "deleteSection", id, null);
  await db.section.delete({ where: { id } });
  refreshStore();
}

// ---------------- Banners ----------------

export async function saveBanner(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "saveBanner", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  try {
    const id = str(form, "id");
    const title = str(form, "title");
    if (title.length < 2) return { error: "Title is required." };
    const href = str(form, "ctaHref");
    if (href && !href.startsWith("/") && !href.startsWith("https://")) return { error: "Link must start with / or https://" };
    const upload = form.get("image");
    const [newImage] = upload instanceof File && upload.size ? await uploadImages([upload]) : [];
    const data = {
      eyebrow: str(form, "eyebrow") || null,
      title,
      body: str(form, "body") || null,
      ctaLabel: str(form, "ctaLabel") || null,
      ctaHref: href || null,
      tone: z.enum(["clay", "marigold", "indigo", "leaf"]).catch("clay").parse(str(form, "tone")),
      active: form.get("active") === "on",
      startsAt: optDate(form, "startsAt"),
      endsAt: optDate(form, "endsAt"),
      sortOrder: Number(str(form, "sortOrder")) || 0,
      ...(newImage ? { imageUrl: newImage } : form.get("removeImage") === "on" ? { imageUrl: null } : {}),
    };
    if (id) await db.banner.update({ where: { id }, data });
    else await db.banner.create({ data });
    refreshStore();
    return { ok: "Saved." };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function toggleBanner(id: string, active: boolean) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "toggleBanner", id, String(active));
  await db.banner.update({ where: { id }, data: { active } });
  refreshStore();
}

export async function deleteBanner(id: string) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "deleteBanner", id, null);
  await db.banner.delete({ where: { id } });
  refreshStore();
}

// ---------------- Coupons ----------------

export async function saveCoupon(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "saveCoupon", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  const code = str(form, "code").toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return { error: "Code: 3-20 letters or numbers." };
  const percent = Number(str(form, "percentOff")) || null;
  const flat = str(form, "flatOff") ? toPaise(form.get("flatOff")) : null;
  if (!percent && !flat) return { error: "Set a percent or a flat amount." };
  if (percent && (percent < 1 || percent > 90)) return { error: "Percent must be 1-90." };
  const data = {
    percentOff: percent,
    flatOffPaise: percent ? null : flat,
    minOrderPaise: toPaise(form.get("minOrder") || "0") ?? 0,
    maxUses: Number(str(form, "maxUses")) || null,
    active: form.get("active") === "on",
    startsAt: optDate(form, "startsAt"),
    endsAt: optDate(form, "endsAt"),
  };
  await db.coupon.upsert({ where: { code }, update: data, create: { code, ...data } });
  revalidatePath("/admin/coupons");
  return { ok: `Saved ${code}.` };
}

export async function toggleCoupon(id: string, active: boolean) {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "toggleCoupon", id, String(active));
  await db.coupon.update({ where: { id }, data: { active } });
  revalidatePath("/admin/coupons");
}

// ---------------- Orders ----------------

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CANCELLED"],
  // Refunded is reached only through refundOrder, which actually sends the money back.
  PAID: ["PRINTING", "SHIPPED"],
  PRINTING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export async function updateOrder(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  const id = str(form, "id");
  const to = str(form, "status") as OrderStatus;
  const order = await db.order.findUnique({ where: { id }, include: { items: true, user: true } });
  if (!order) return { error: "Order not found." };
  if (to === order.status) {
    await db.order.update({ where: { id }, data: { notes: str(form, "notes") || order.notes } });
    revalidatePath(`/admin/orders/${id}`);
    return { ok: "Notes saved." };
  }
  if (!NEXT[order.status].includes(to)) return { error: `Cannot move from ${order.status} to ${to}.` };

  const courier = str(form, "courier") || null;
  const trackingNumber = str(form, "trackingNumber") || null;
  const trackingUrl = str(form, "trackingUrl") || null;
  if (to === "SHIPPED" && !trackingNumber) return { error: "Add the tracking number before marking shipped." };
  if (trackingUrl && !trackingUrl.startsWith("https://")) return { error: "Tracking link must start with https://" };

  const updated = await db.order.update({
    where: { id },
    data: {
      status: to,
      notes: str(form, "notes") || order.notes,
      ...(to === "SHIPPED" ? { courier, trackingNumber, trackingUrl, shippedAt: new Date() } : {}),
      ...(to === "DELIVERED" ? { deliveredAt: new Date(), reviewAskedAt: new Date() } : {}),
      events: { create: { type: to.toLowerCase(), detail: `by ${admin.email}` } },
    },
    include: { items: true, user: true },
  });

  await logAdmin(admin.email, "order.status", updated.number, `${order.status} -> ${to}`);
  if (to === "SHIPPED") await sendEmail(updated.user.email, `Shipped: order ${updated.number}`, ShippedEmail({ order: updated }));
  if (to === "DELIVERED") await sendEmail(updated.user.email, `Delivered. Thank you from ${brand.name}`, DeliveredEmail({ order: updated }));
  if (to === "CANCELLED" || to === "REFUNDED") await sendEmail(updated.user.email, `Order ${updated.number} ${to === "REFUNDED" ? "refunded" : "cancelled"}`, OrderCancelledEmail({ order: updated, refunded: to === "REFUNDED" }));
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${id}`);
  return { ok: `Moved to ${to}.${to === "REFUNDED" ? " Issue the refund itself from the Razorpay dashboard." : ""}` };
}

// ---------------- Quotes ----------------

export async function priceQuote(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "priceQuote", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  const id = str(form, "id");
  const action = str(form, "action");
  const quote = await db.quote.findUnique({ where: { id } });
  if (!quote) return { error: "Quote not found." };
  if (action === "reject") {
    await db.quote.update({ where: { id }, data: { status: "REJECTED", adminMessage: str(form, "message") || null } });
    revalidatePath(`/admin/quotes/${id}`);
    return { ok: "Marked as not printable." };
  }
  const price = toPaise(form.get("price"));
  if (!price || price < 100) return { error: "Enter a price." };
  const days = Math.max(1, Math.min(30, Number(str(form, "validDays")) || 7));
  const updated = await db.quote.update({
    where: { id },
    data: { status: "QUOTED", quotedPaise: price, adminMessage: str(form, "message") || null, quotedAt: new Date(), expiresAt: new Date(Date.now() + days * 86400_000) },
    include: { user: true },
  });
  await sendEmail(updated.user.email, `Your quote ${updated.number} is ready`, QuoteReadyEmail({ quote: updated }));
  revalidatePath(`/admin/quotes/${id}`);
  revalidatePath("/admin");
  return { ok: "Quote sent to the customer." };
}

// ---------------- Settings ----------------

export async function saveSettings(_: AdminState, form: FormData): Promise<AdminState> {
  const admin = await assertAdmin();
  await logAdmin(admin.email, "saveSettings", str(form, "id") || str(form, "name") || str(form, "code") || null, null);
  const shipping = toPaise(form.get("shipping"));
  const freeOver = toPaise(form.get("freeOver"));
  const serviceMin = toPaise(form.get("serviceMin"));
  const servicePercent = Number(str(form, "servicePercent"));
  const gstPercent = Number(str(form, "gstPercent"));
  if (shipping == null || freeOver == null || serviceMin == null) return { error: "Check the rupee amounts." };
  if (!(servicePercent >= 0 && servicePercent <= 10)) return { error: "Service charge must be 0-10%." };
  if (!(gstPercent >= 0 && gstPercent <= 28)) return { error: "GST must be 0-28%." };
  const gstin = str(form, "gstin").toUpperCase();
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return { error: "GSTIN format looks wrong." };
  await db.storeSetting.upsert({
    where: { id: 1 },
    update: { shippingPaise: shipping, freeShippingOverPaise: freeOver, serviceMinPaise: serviceMin, servicePercent, gstPercent, gstin: gstin || null, announcement: str(form, "announcement") || null },
    create: { id: 1, shippingPaise: shipping, freeShippingOverPaise: freeOver, serviceMinPaise: serviceMin, servicePercent, gstPercent, gstin: gstin || null, announcement: str(form, "announcement") || null },
  });
  refreshStore();
  return { ok: "Settings saved." };
}
