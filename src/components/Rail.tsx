"use client";
import { useEffect, useRef, useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

/** A row of cards that scrolls sideways: swipe on touch, arrow buttons on desktop. */
export function Rail({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const step = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div className="relative">
      <div ref={ref} className="rail" role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className={`pointer-events-none absolute inset-x-0 top-[38%] hidden justify-between ${overflows ? "lg:flex" : ""}`}>
        <button type="button" onClick={() => step(-1)} className="pointer-events-auto -ml-5 grid h-11 w-11 place-items-center rounded-full bg-card shadow-[0_6px_20px_-8px_rgba(21,20,18,.4),inset_0_0_0_1px_var(--color-line)] transition hover:scale-105" aria-label={`Scroll ${label} left`}>
          <CaretLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => step(1)} className="pointer-events-auto -mr-5 grid h-11 w-11 place-items-center rounded-full bg-card shadow-[0_6px_20px_-8px_rgba(21,20,18,.4),inset_0_0_0_1px_var(--color-line)] transition hover:scale-105" aria-label={`Scroll ${label} right`}>
          <CaretRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
