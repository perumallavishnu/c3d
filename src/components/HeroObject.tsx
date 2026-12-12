"use client";
// The signature: a vase draws itself in fine hairlines from the plinth up, the way a print is built,
// then a brass light line drifts slowly over it. One clock (gsap.ticker), paused off screen,
// fully drawn and still under reduced motion.
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePage } from "@/engine/next";
import { ease, prefersReducedMotion } from "@/engine";

const N = 64; // hairlines
const BOTTOM = 336;
const TOP = 52;
const MAXW = 216;
// Vase profile, bottom (t=0) to lip (t=1): [t, relative width]
const PROFILE: [number, number][] = [[0, 0.46], [0.07, 0.6], [0.32, 0.96], [0.56, 0.74], [0.76, 0.36], [0.88, 0.31], [1, 0.42]];

function width(t: number) {
  // Catmull-Rom through the profile points, so the silhouette has no kinks.
  let i = 0;
  while (i < PROFILE.length - 2 && t > PROFILE[i + 1][0]) i++;
  const p0 = PROFILE[Math.max(0, i - 1)][1], p1 = PROFILE[i][1], p2 = PROFILE[i + 1][1], p3 = PROFILE[Math.min(PROFILE.length - 1, i + 2)][1];
  const u = (t - PROFILE[i][0]) / (PROFILE[i + 1][0] - PROFILE[i][0]);
  return 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u) * MAXW;
}
const LINES = Array.from({ length: N }, (_, i) => {
  const t = i / (N - 1);
  return { y: BOTTOM - t * (BOTTOM - TOP), w: width(t) };
});

export function HeroObject() {
  const root = useRef<SVGSVGElement>(null);

  usePage(() => {
    const svg = root.current;
    if (!svg) return;
    const lines = gsap.utils.toArray<SVGLineElement>("[data-l]", svg);
    const glow = svg.querySelector<SVGLineElement>("[data-glow]")!;
    gsap.set(svg, { visibility: "visible" });
    if (prefersReducedMotion()) return;

    const tl = gsap.timeline({ delay: 0.2 });
    tl.fromTo(svg.querySelector("[data-plinth]"), { scaleX: 0, transformOrigin: "50% 50%" }, { scaleX: 1, duration: 0.9, ease: ease.out })
      .fromTo(lines, { scaleX: 0, transformOrigin: "50% 50%" }, { scaleX: 1, duration: 0.9, ease: ease.out, stagger: 0.02 }, 0.25);

    // Idle: a brass line drifts up and down the vase, matching its width at each height.
    const set = (k: number) => {
      const t = (Math.sin(k) + 1) / 2;
      const w = width(t);
      const y = BOTTOM - t * (BOTTOM - TOP);
      glow.setAttribute("x1", String(150 - w / 2));
      glow.setAttribute("x2", String(150 + w / 2));
      glow.setAttribute("y1", String(y));
      glow.setAttribute("y2", String(y));
    };
    let start = 0;
    const tick = (time: number) => set((time - start) * 0.42 - Math.PI / 2);
    let ready = false;
    let visible = true;
    const sync = () => { gsap.ticker.remove(tick); if (ready && visible) gsap.ticker.add(tick); };
    tl.call(() => { start = gsap.ticker.time; ready = true; sync(); })
      .fromTo(glow, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: ease.soft });
    const st = ScrollTrigger.create({ trigger: svg, start: "top bottom", end: "bottom top", onToggle: (s) => { visible = s.isActive; sync(); } });
    return () => { gsap.ticker.remove(tick); st.kill(); };
  });

  return (
    <svg ref={root} data-hero-art viewBox="0 0 300 380" className="h-full w-full" role="img" aria-label="Line drawing of a vase, built up from fine print layers">
      <line data-plinth x1="22" x2="278" y1={BOTTOM + 12} y2={BOTTOM + 12} stroke="var(--color-ink)" strokeWidth="1.4" />
      {LINES.map((l, i) => (
        <line key={i} data-l x1={150 - l.w / 2} x2={150 + l.w / 2} y1={l.y} y2={l.y} stroke="var(--color-ink)" strokeWidth="0.75" opacity={0.35 + 0.45 * (i % 4 === 0 ? 1 : 0.55)} />
      ))}
      <line data-glow x1="150" x2="150" y1={BOTTOM} y2={BOTTOM} stroke="var(--color-gold)" strokeWidth="2" opacity="0" />
    </svg>
  );
}
