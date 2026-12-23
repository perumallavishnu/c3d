import { Cube } from "@/components/Logo";

const WORDS = ["C3D WORLD", "Made to order", "Handle with joy", "Printed in Bhimavaram", "Finished by hand"];

/** The roller stamp from our boxes, as a slow band across the page. Decorative: hidden from screen readers. */
export function StampLine() {
  const run = (
    <div className="stamp__run">
      {WORDS.map((w) => (
        <span key={w} className="flex items-center gap-[1.4rem]">
          {w}
          <Cube size={16} />
        </span>
      ))}
    </div>
  );
  return (
    <div className="stamp" aria-hidden="true">
      <div className="stamp__track">
        {run}
        {run}
        {run}
        {run}
      </div>
    </div>
  );
}
