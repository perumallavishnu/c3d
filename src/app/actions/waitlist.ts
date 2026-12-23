"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, isDisposableEmail, verifyHuman } from "@/lib/security";
import { rateLimit } from "@/lib/ratelimit";
import { sendEmail } from "@/lib/email/send";
import { WaitlistEmail } from "@/lib/email/templates";

const schema = z.object({
  name: z.string().trim().min(1, "Tell us your name.").max(80),
  email: z.string().trim().toLowerCase().email("Check the email address.").max(200),
  phone: z.string().trim().max(20).optional().transform((v) => v || undefined),
  company: z.string().max(0).optional(), // honeypot: people never fill it
});

export async function joinWaitlist(_: unknown, form: FormData): Promise<{ ok: boolean; error?: string; again?: boolean }> {
  const ip = await clientIp();
  if (!(await rateLimit(`waitlist:${ip}`, 8, 60 * 60))) return { ok: false, error: "Too many tries from this connection. Please try again in a while." };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." };
  const { name, email, phone } = parsed.data;
  if (!(await verifyHuman(String(form.get("cf-turnstile-response") ?? "")))) return { ok: false, error: "Please complete the check and try again." };
  if (isDisposableEmail(email)) return { ok: false, error: "Please use your own email address, not a temporary inbox." };
  const existing = await db.waitlistEntry.findUnique({ where: { email } });
  if (existing) return { ok: true, again: true };
  await db.waitlistEntry.create({ data: { name, email, phone } });
  await sendEmail(email, "You're on the C3D WORLD list", WaitlistEmail({ name }));
  return { ok: true };
}
