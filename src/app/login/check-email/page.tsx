import type { Metadata } from "next";
import Link from "next/link";
import { EnvelopeSimpleOpen } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = { title: "Check your email", robots: { index: false } };

export default function CheckEmail() {
  return (
    <div className="mx-auto max-w-xl px-[var(--gutter)] py-24 text-center">
      <EnvelopeSimpleOpen size={44} weight="light" aria-hidden="true" className="mx-auto text-accent" />
      <h1 className="display mt-6 text-[length:var(--t-l)]">Check your email</h1>
      <p className="mt-4 text-[16px] leading-relaxed text-ink-2">
        We sent you a sign-in link. Open it on this device to continue. It works once and expires in 30 minutes.
      </p>
      <p className="mt-3 text-sm text-muted">Nothing in a minute? Look in Spam or Promotions, or ask for a new link.</p>
      <Link href="/login" className="btn btn-ghost mt-8">Send a new link</Link>
    </div>
  );
}
