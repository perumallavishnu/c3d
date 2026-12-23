"use client";
import { Printer, ArrowLeft } from "@phosphor-icons/react";

export function PrintBar({ back, label = "Print or save as PDF" }: { back: string; label?: string }) {
  return (
    <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
      <a href={back} className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft size={14} aria-hidden="true" /> Back</a>
      <button type="button" onClick={() => window.print()} className="btn btn-ink min-h-10 px-4 text-sm"><Printer size={16} aria-hidden="true" /> {label}</button>
    </div>
  );
}
