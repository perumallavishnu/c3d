// Global motion: runs once on the client, before the first page initializes.
// Page transition: ink panels rise from the bottom to cover the page, then lift away
// from the top to show the next one. Calm and quick, never in the way of shopping.
import { gsap } from "gsap";
import { ease, setTransition } from "@/engine";

export function setupMotion() {
  setTransition({
    leave: (c) =>
      gsap
        .timeline()
        .set(c, { autoAlpha: 1 })
        .fromTo(
          c.querySelectorAll(".curtain__bar"),
          { yPercent: 101 },
          { yPercent: 0, duration: 0.55, ease: ease.inOut, stagger: { each: 0.03, from: "end" } },
        ),
    enter: (c) => {
      // A server redirect changes the page without a leave: nothing to uncover.
      if (gsap.getProperty(c, "visibility") === "hidden") return Promise.resolve();
      return gsap
        .timeline()
        .to(c.querySelectorAll(".curtain__bar"), { yPercent: -101, duration: 0.6, ease: ease.inOut, stagger: { each: 0.03, from: "start" } })
        .set(c, { autoAlpha: 0 });
    },
  });
}
