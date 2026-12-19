"use client";
// Next.js App Router adapter. Render <Engine setup={…} /> once, as the LAST child of <body>.
// Internal links (plain <a> or next/link) navigate client-side. The current page stays on screen
// until the next one is ready; a thin line at the top shows progress only if that takes a moment.
// Opt out with data-no-transition.
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { boot, enter, onPage, type PageFn } from "./index";

const SHOW_AFTER = 180; // ms: fast pages never show the line
let showTimer = 0;
let giveUp = 0;
const bar = () => document.getElementById("progress");

function progressStart() {
  const el = bar();
  if (!el) return;
  clearTimeout(showTimer);
  clearTimeout(giveUp);
  gsap.killTweensOf(el);
  gsap.set(el, { scaleX: 0, autoAlpha: 0 });
  showTimer = window.setTimeout(() => {
    gsap.set(el, { autoAlpha: 1 });
    gsap.to(el, { scaleX: 0.9, duration: 8, ease: "power3.out" });
  }, SHOW_AFTER);
  giveUp = window.setTimeout(progressDone, 15000);
}

function progressDone() {
  const el = bar();
  clearTimeout(showTimer);
  clearTimeout(giveUp);
  if (!el || gsap.getProperty(el, "opacity") === 0) return;
  gsap.killTweensOf(el);
  gsap.timeline().to(el, { scaleX: 1, duration: 0.2, ease: "power2.out" }).to(el, { autoAlpha: 0, duration: 0.25 });
}

export function Engine({ setup }: { setup?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const mode = useRef<"idle" | "push" | "pop">("idle");
  const first = useRef(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { boot(setup); }, []);

  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.hasAttribute("data-no-transition")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === location.pathname) return; // hash or query change on the same page: Next handles it
      e.preventDefault();
      mode.current = "push";
      const href = url.pathname + url.search + url.hash;
      progressStart();
      router.push(href, { scroll: false });
    };
    const onPop = () => { mode.current = "pop"; };
    document.addEventListener("click", onClick, true);
    addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      removeEventListener("popstate", onPop);
    };
  }, [router]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const pop = mode.current === "pop";
    mode.current = "idle";
    progressDone();
    enter({ transition: false, scrollTop: !pop });
  }, [pathname]);

  return null;
}

/** Component-level page code: runs when the page is ready, reverted on leave. */
export function usePage(fn: PageFn) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => onPage(fn), []);
}
