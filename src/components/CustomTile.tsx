import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { SphereFigure } from "@/components/SphereFigure";

/** Fills the end of a short product row with something useful: an invitation to order a custom piece. */
export function CustomTile({ span = 1 }: { span?: number }) {
  return (
    <Link
      href="/custom"
      className="row relative flex min-h-56 flex-col justify-between overflow-hidden rounded-[var(--radius-card)] bg-paper-2 p-6"
      style={{ gridColumn: `span ${span} / span ${span}` }}
    >
      <SphereFigure className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 opacity-60" />
      <p className="eyebrow relative">Made to measure</p>
      <span className="relative">
        <span className="display block max-w-[16ch] text-[clamp(1.6rem,1.1rem+1.4vw,2.3rem)]">Need another size, colour or your own design?</span>
        <span className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-semibold uppercase tracking-[0.14em]">
          Request a custom piece <ArrowRight size={16} aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
