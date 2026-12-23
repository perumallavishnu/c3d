"use client";
import Script from "next/script";

/**
 * Cloudflare Turnstile: a privacy-friendly "are you human" check, usually invisible.
 * Shows nothing unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set. It adds a hidden
 * cf-turnstile-response field to the form it sits in; the server checks it with verifyHuman().
 */
export function BotCheck({ className = "" }: { className?: string }) {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!key) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div className={`cf-turnstile min-h-[65px] ${className}`} data-sitekey={key} data-theme="light" data-size="flexible" />
    </>
  );
}
