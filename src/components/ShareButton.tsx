"use client";
import { useState } from "react";
import { ShareNetwork, Check } from "@phosphor-icons/react";

/** Native share sheet on phones; copies the link elsewhere. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${location.origin}${path}`;
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch { /* closed */ }
      return;
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink-2 hover:text-ink" aria-live="polite">
      {copied ? <Check size={18} aria-hidden="true" /> : <ShareNetwork size={18} aria-hidden="true" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
