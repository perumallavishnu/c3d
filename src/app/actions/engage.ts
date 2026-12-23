"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { clientIp, verifyHuman } from "@/lib/security";
import { assertAdmin, getUser } from "@/lib/session";
import { rateLimit } from "@/lib/ratelimit";
import { sendEmail } from "@/lib/email/send";
import { ContactMessageEmail } from "@/lib/email/templates";
import { brand } from "@/lib/brand";
import { canReview } from "@/lib/reviews";

// ---------- Wishlist ----------

export async function toggleWishlist(productId: string): Promise<{ ok: boolean; saved?: boolean; needLogin?: boolean }> {
  const user = await getUser();
  if (!user) return { ok: false, needLogin: true };
  if (!z.string().cuid().safeParse(productId).success) return { ok: false };
  const key = { userId_productId: { userId: user.id, productId } };
  const existing = await db.wishlistItem.findUnique({ where: key });
  if (existing) {
    await db.wishlistItem.delete({ where: key });
  } else {
    const product = await db.product.findFirst({ where: { id: productId, status: "ACTIVE" } });
    if (!product) return { ok: false };
    if ((await db.wishlistItem.count({ where: { userId: user.id } })) >= 100) return { ok: false };
    await db.wishlistItem.create({ data: { userId: user.id, productId } });
  }
  revalidatePath("/wishlist");
  return { ok: true, saved: !existing };
}

// ---------- Reviews (verified buyers only) ----------

const reviewSchema = z.object({
  productId: z.string().cuid(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(80).optional().transform((v) => v || null),
  body: z.string().trim().min(10, "Write at least a short sentence.").max(1500),
});

export async function submitReview(_: unknown, form: FormData): Promise<{ ok: boolean; error?: string }> {
  const user = await getUser();
  if (!user) return { ok: false, error: "Sign in to write a review." };
  if (!(await rateLimit(`review:${user.id}`, 10, 60 * 60))) return { ok: false, error: "Please try again later." };
  const parsed = reviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { productId, rating, title, body } = parsed.data;
  if (!(await canReview(user.id, productId))) return { ok: false, error: "Reviews open once your order of this piece is delivered." };
  await db.review.upsert({
    where: { productId_userId: { productId, userId: user.id } },
    update: { rating, title, body },
    create: { productId, userId: user.id, rating, title, body },
  });
  const p = await db.product.findUnique({ where: { id: productId }, select: { slug: true } });
  if (p) revalidatePath(`/p/${p.slug}`);
  return { ok: true };
}

export async function setReviewHidden(id: string, hidden: boolean) {
  await assertAdmin();
  const r = await db.review.update({ where: { id }, data: { hidden: Boolean(hidden) }, include: { product: { select: { slug: true } } } });
  revalidatePath("/admin/reviews");
  revalidatePath(`/p/${r.product.slug}`);
}

// ---------- Contact form ----------

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please add your name.").max(80),
  email: z.string().trim().toLowerCase().email("Please add a valid email address.").max(200),
  phone: z.string().trim().max(20).optional().transform((v) => v || null),
  orderRef: z.string().trim().max(40).optional().transform((v) => v || null),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(3000),
  company: z.string().max(0).optional(), // honeypot: real people never fill this hidden field
});

export async function sendContact(_: unknown, form: FormData): Promise<{ ok: boolean; error?: string }> {
  const ip = await clientIp();
  if (!(await rateLimit(`contact:${ip}`, 5, 60 * 60))) return { ok: false, error: "Too many messages from this connection. Please email us directly." };
  if (!(await verifyHuman(String(form.get("cf-turnstile-response") ?? "")))) return { ok: false, error: "Please complete the check and try again." };
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { company: _hp, ...data } = parsed.data;
  void _hp;
  const msg = await db.contactMessage.create({ data });
  await sendEmail(process.env.EMAIL_REPLY_TO || brand.email, `New message from ${data.name}`, ContactMessageEmail({ m: msg }));
  return { ok: true };
}

export async function setMessageHandled(id: string, handled: boolean) {
  await assertAdmin();
  await db.contactMessage.update({ where: { id }, data: { handled: Boolean(handled) } });
  revalidatePath("/admin/messages");
}
