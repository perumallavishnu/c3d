import "server-only";
import { headers } from "next/headers";
import { db } from "@/lib/db";

/**
 * The visitor's IP. Hosting proxies (Vercel, Cloudflare) set these headers themselves and overwrite
 * what the browser sends, so prefer them over the first x-forwarded-for value, which a client can fake.
 */
export async function clientIp(h?: Headers): Promise<string> {
  const hd = h ?? (await headers());
  return (
    hd.get("cf-connecting-ip") ??
    hd.get("x-vercel-forwarded-for")?.split(",")[0].trim() ??
    hd.get("x-real-ip") ??
    hd.get("x-forwarded-for")?.split(",")[0].trim() ??
    "local"
  );
}

/** Writes one line to the admin activity log. Never throws: logging must not block the action. */
export async function logAdmin(adminEmail: string, action: string, target?: string | null, detail?: string | null) {
  try {
    await db.adminLog.create({ data: { adminEmail, action, target: target ?? null, detail: detail?.slice(0, 500) ?? null, ip: await clientIp().catch(() => null) } });
  } catch (e) {
    console.error("[adminlog]", e);
  }
}

// Throwaway inbox services used to make fake accounts. Not complete, but it stops the lazy ones.
const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.net", "sharklasers.com", "10minutemail.com", "10minutemail.net",
  "tempmail.com", "temp-mail.org", "temp-mail.io", "yopmail.com", "yopmail.net", "trashmail.com", "getnada.com", "nada.email",
  "dispostable.com", "maildrop.cc", "mailnesia.com", "mintemail.com", "throwawaymail.com", "fakeinbox.com", "emailondeck.com",
  "mohmal.com", "tempail.com", "burnermail.io", "spamgourmet.com", "mailcatch.com", "moakt.com", "tmpmail.org", "tmail.ws",
  "emailfake.com", "fakemail.net", "inboxkitten.com", "1secmail.com", "1secmail.org", "1secmail.net", "mail.tm", "tempr.email",
  "discard.email", "spambox.us", "mytemp.email", "33mail.com", "anonaddy.me", "linshiyouxiang.net", "byom.de", "trbvm.com",
]);

export function isDisposableEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase().trim() ?? "";
  if (!domain) return true;
  if (DISPOSABLE.has(domain)) return true;
  return [...DISPOSABLE].some((d) => domain.endsWith(`.${d}`));
}

/** True when the bot check is switched on (both Cloudflare Turnstile keys are set). */
export const botCheckEnabled = () => Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

/**
 * Cloudflare Turnstile check. Returns true when the token is valid, or when the check is not set up
 * (so local development keeps working). In production, set both keys to switch it on.
 */
export async function verifyHuman(token: string | null | undefined): Promise<boolean> {
  if (!botCheckEnabled()) return true;
  if (!token || token.length > 2048) return false;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, remoteip: await clientIp() });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, cache: "no-store" });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
