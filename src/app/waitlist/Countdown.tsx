"use client";
import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** Days, hours, minutes and seconds until the doors open. Reloads into the shop at zero. */
export function Countdown({ at }: { at: string }) {
  const target = new Date(at).getTime();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const ms = target - Date.now();
      setLeft(Math.max(0, ms));
      if (ms <= 0) location.assign("/");
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [target]);

  const s = Math.floor((left ?? 0) / 1000);
  const parts = [
    ["Days", Math.floor(s / 86400)],
    ["Hours", Math.floor((s % 86400) / 3600)],
    ["Minutes", Math.floor((s % 3600) / 60)],
    ["Seconds", s % 60],
  ] as const;
  return (
    <div role="timer" aria-live="off" aria-label="Time until the shop opens" className="flex gap-2 sm:gap-3">
      {parts.map(([label, v]) => (
        <div key={label} className="min-w-[4.2rem] rounded-[var(--radius-card)] bg-ink px-3 py-3 text-center text-paper sm:min-w-[5.2rem]">
          <span className="num block text-[clamp(1.8rem,1.2rem+2vw,2.8rem)] font-light leading-none">{left === null ? "--" : pad(v)}</span>
          <span className="mt-1.5 block font-[family-name:var(--font-display)] text-[10px] uppercase tracking-[0.14em] text-paper/70">{label}</span>
        </div>
      ))}
    </div>
  );
}
