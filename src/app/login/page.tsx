import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { EnvelopeSimple, ShieldCheck } from "@phosphor-icons/react/dist/ssr";
import { signIn, devLoginEnabled } from "@/auth";
import { getUser } from "@/lib/session";
import { Logo } from "@/components/Logo";
import { brand } from "@/lib/brand";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp, isDisposableEmail, verifyHuman } from "@/lib/security";
import { BotCheck } from "@/components/BotCheck";

export const metadata: Metadata = { title: "Sign in or create an account", robots: { index: false } };

function safeNext(n?: string) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/";
}

const ERRORS: Record<string, string> = {
  InvalidEmail: "That email address does not look right. Please check it and try again.",
  EmailSignin: "We could not send the sign-in email just now. Please try again in a minute.",
  EmailSignInError: "We could not send the sign-in email just now. Please try again in a minute.",
  Verification: "That sign-in link has expired or was already used. Ask for a new one below.",
  OAuthAccountNotLinked: "This email is already registered. Sign in with the email link instead.",
  AccessDenied: "Google did not confirm this email address. Try another account or the email link.",
  Blocked: "This account is not able to sign in. If you think this is a mistake, email us.",
  Disposable: "Please use your own email address. Temporary inboxes cannot open an account.",
  Bot: "Please complete the check above the button and try again.",
  TooMany: "Too many sign-in attempts from this connection. Please wait an hour and try again.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const dest = safeNext(next);
  if (await getUser()) redirect(dest);
  const googleReady = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const after = `/onboarding?next=${encodeURIComponent(dest)}`;

  async function emailSignIn(form: FormData) {
    "use server";
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const back = (code: string) => redirect(`/login?error=${code}&next=${encodeURIComponent(dest)}`);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) back("InvalidEmail");
    if (!(await verifyHuman(String(form.get("cf-turnstile-response") ?? "")))) back("Bot");
    if (!(await rateLimit(`signin-ip:${await clientIp()}`, 10, 60 * 60))) back("TooMany");
    if (isDisposableEmail(email)) back("Disposable");
    try {
      await signIn("email", { email, redirectTo: after });
    } catch (err) {
      if (err instanceof AuthError) redirect(`/login?error=${err.type}&next=${encodeURIComponent(dest)}`);
      throw err;
    }
  }

  return (
    <div className="mx-auto grid max-w-[1320px] gap-12 px-[var(--gutter)] py-14 md:grid-cols-2 md:py-20">
      <div className="max-w-md">
        <Logo height={52} className="text-ink" />
        <h1 className="display mt-6 text-[clamp(2.4rem,1.8rem+2.4vw,3.6rem)]">Sign in or create an account</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-ink-2">
          No password needed. Continue with Google, or get a one-tap sign-in link by email. New here? The same step creates your account.
        </p>
        <ul className="mt-8 grid gap-3 text-[15px] text-ink-2">
          <li className="flex gap-3"><ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" /> Track every order and download invoices</li>
          <li className="flex gap-3"><ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" /> Save addresses and your wishlist</li>
          <li className="flex gap-3"><ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" /> Your cart moves with you to your account</li>
        </ul>
      </div>
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-line bg-card p-6 md:p-8">
        {error ? <p className="err mb-5" role="alert">{ERRORS[error] ?? "Sign-in did not complete. Please try again."}</p> : null}

        {googleReady ? (
          <>
            <form
              action={async () => {
                "use server";
                await signIn("google", { redirectTo: after });
              }}
            >
              <button className="btn btn-ghost w-full">
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
                </svg>
                Continue with Google
              </button>
            </form>
            <p className="my-6 flex items-center gap-4 text-[12px] uppercase tracking-[0.14em] text-muted">
              <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
            </p>
          </>
        ) : null}

        <form action={emailSignIn} className="grid gap-3">
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required className="input" placeholder="you@example.com" />
          </div>
          <BotCheck />
          <button className="btn btn-ink w-full">
            <EnvelopeSimple size={16} aria-hidden="true" /> Email me a sign-in link
          </button>
          <p className="hint">The link works once and expires in 30 minutes.</p>
        </form>

        {devLoginEnabled ? (
          <form
            className="mt-6 grid gap-3 border-t border-dashed border-line pt-6"
            action={async (form: FormData) => {
              "use server";
              await signIn("dev", { email: String(form.get("email") ?? ""), redirectTo: after });
            }}
          >
            <div className="field">
              <label htmlFor="dev-email">Developer login (only on localhost)</label>
              <input id="dev-email" name="email" type="email" required className="input" placeholder="email@example.com" />
              <p className="hint">Turned off automatically in production builds.</p>
            </div>
            <button className="btn btn-ghost">Sign in instantly (dev)</button>
          </form>
        ) : null}

        <p className="mt-6 text-xs leading-relaxed text-muted">
          By continuing you agree to our <Link href="/legal/terms" className="link inline-block py-1">terms</Link> and{" "}
          <Link href="/legal/privacy" className="link inline-block py-1">privacy policy</Link>. Questions? {brand.email}
        </p>
      </div>
    </div>
  );
}
