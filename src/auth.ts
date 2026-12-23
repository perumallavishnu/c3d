import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { EmailConfig } from "next-auth/providers/email";
import { cookies } from "next/headers";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import { authConfig } from "@/auth.config";
import { sendEmail } from "@/lib/email/send";
import { SignInEmail } from "@/lib/email/templates";
import { rateLimit } from "@/lib/ratelimit";
import { isDisposableEmail, logAdmin } from "@/lib/security";
import { brand } from "@/lib/brand";
import { GUEST_CART_COOKIE, mergeGuestCart } from "@/lib/guest-cart";

const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

// Email sign-up / sign-in with a one-time link (no passwords to leak or forget).
// Sends through Resend in production; without RESEND_API_KEY the email is saved to storage/outbox.
const EmailLink: EmailConfig = {
  id: "email",
  type: "email",
  name: "Email",
  maxAge: 60 * 30,
  async sendVerificationRequest({ identifier, url }) {
    if (!(await rateLimit(`magic:${identifier}`, 5, 60 * 60))) throw new Error("Too many sign-in emails");
    const res = await sendEmail(identifier, `Your ${brand.name} sign-in link`, SignInEmail({ url }));
    if (!res.ok) throw new Error("Could not send the sign-in email");
  },
};

// Password-free local login so you can test without Google keys. Never active in production builds.
const devLoginEnabled = process.env.NODE_ENV !== "production" && process.env.DEV_LOGIN === "1";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  providers: [
    // Linking by email is safe here: Google must report the address as verified (see signIn below),
    // and email accounts are verified by the magic link. So one person keeps one account either way.
    Google({ allowDangerousEmailAccountLinking: true }),
    EmailLink,
    ...(devLoginEnabled
      ? [
          Credentials({
            id: "dev",
            name: "Dev login",
            credentials: { email: { label: "Email", type: "email" } },
            async authorize(creds) {
              const email = String(creds?.email ?? "").trim().toLowerCase();
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
              const user = await db.user.upsert({ where: { email }, update: {}, create: { email, emailVerified: new Date() } });
              return { id: user.id, email: user.email, name: user.name };
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile, user, email }) {
      // Google must have verified the address, otherwise anyone could claim an email.
      if (account?.provider === "google" && profile?.email_verified !== true) return false;
      const address = (user?.email ?? profile?.email ?? "").toLowerCase();
      if (address) {
        // Throwaway inboxes cannot open new accounts (existing customers are never locked out by this).
        const existing = await db.user.findUnique({ where: { email: address }, select: { blockedAt: true } });
        if (existing?.blockedAt) return "/login?error=Blocked";
        if (!existing && isDisposableEmail(address)) return "/login?error=Disposable";
      }
      void email;
      return true;
    },
  },
  events: {
    async signIn({ user }) {
      if (user.email && adminEmails.includes(user.email.toLowerCase())) {
        await db.user.update({ where: { email: user.email }, data: { role: "ADMIN" } });
        await logAdmin(user.email, "admin.sign-in");
      }
      // Carry over anything added to the cart before signing in.
      if (user.id) {
        try {
          const jar = await cookies();
          const raw = jar.get(GUEST_CART_COOKIE)?.value;
          if (raw) {
            await mergeGuestCart(user.id, raw);
            jar.delete(GUEST_CART_COOKIE);
          }
        } catch (err) {
          console.error("[auth] guest cart merge failed", err);
        }
      }
    },
  },
});

export { devLoginEnabled };
