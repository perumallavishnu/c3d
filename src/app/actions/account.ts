"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { sendEmail } from "@/lib/email/send";
import { WelcomeEmail } from "@/lib/email/templates";
import { brand } from "@/lib/brand";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; ok?: boolean; values?: Record<string, string> };

const phoneSchema = z
  .string()
  .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""))
  .refine((s) => /^[6-9]\d{9}$/.test(s), "Enter a 10-digit Indian mobile number");

const onboardingSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  phone: phoneSchema,
  marketing: z.string().optional(),
  next: z.string().optional(),
});

function safeNext(next?: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function completeOnboarding(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const raw = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const parsed = onboardingSchema.safeParse(raw);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] = i.message;
    return { fieldErrors: fe, values: raw };
  }
  const { name, phone, marketing, next } = parsed.data;
  const taken = await db.user.findFirst({ where: { phone: `+91${phone}`, NOT: { id: user.id } }, select: { id: true } });
  if (taken) return { fieldErrors: { phone: "This number is already linked to another account" }, values: raw };

  const updated = await db.user.update({
    where: { id: user.id },
    data: { name, phone: `+91${phone}`, marketingOptIn: marketing === "on" },
  });
  if (!updated.welcomedAt) {
    await sendEmail(updated.email, `Welcome to ${brand.name}, ${name.split(" ")[0]}`, WelcomeEmail({ name: name.split(" ")[0] }));
    await db.user.update({ where: { id: user.id }, data: { welcomedAt: new Date() } });
  }
  redirect(safeNext(next));
}

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(60),
  phone: phoneSchema,
  line1: z.string().trim().min(4, "House / street is required").max(120),
  line2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(40),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "6-digit PIN code"),
});

export async function saveAddress(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const raw = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const parsed = addressSchema.safeParse(raw);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[String(i.path[0])] = i.message;
    return { fieldErrors: fe, values: raw };
  }
  const count = await db.address.count({ where: { userId: user.id } });
  if (count >= 10) return { error: "You can save up to 10 addresses." };
  await db.address.create({ data: { ...parsed.data, line2: parsed.data.line2 || null, userId: user.id, isDefault: count === 0 } });
  revalidatePath("/checkout");
  revalidatePath("/account");
  return { ok: true };
}

export async function deleteAddress(id: string) {
  const user = await requireUser();
  await db.address.deleteMany({ where: { id, userId: user.id } }); // userId scope: you can only delete your own
  revalidatePath("/account");
  revalidatePath("/checkout");
}
