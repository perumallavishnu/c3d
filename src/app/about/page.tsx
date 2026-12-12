import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { brand } from "@/lib/brand";
import { SphereFigure } from "@/components/SphereFigure";

export const metadata: Metadata = {
  title: "About us",
  description: `${brand.name} is a small design and 3D printing studio in ${brand.city}. How every piece is made to order, checked by hand and delivered across India.`,
};

const VALUES = [
  { t: "Made to order", d: "Nothing waits in a warehouse. Each piece is printed for you, so it can carry your name, your size or your own design." },
  { t: "Finished by hand", d: "Supports are removed, edges are cleaned and every piece is inspected before it is wrapped." },
  { t: "Answered by people", d: "When you write to us, the person who made your order replies, usually within one working day." },
];

export default function About() {
  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-14 md:pt-20">
      <div className="grid gap-12 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="eyebrow">About us</p>
          <h1 className="display mt-4 text-[length:var(--t-xl)]" data-split="lines" data-intro>A small studio with <em>careful hands.</em></h1>
          <figure className="relative mt-10 grid aspect-[4/3] place-items-center rounded-[var(--radius-card)] bg-paper-2" data-reveal="fade">
            <SphereFigure className="h-[78%] w-[78%]" />
            <figcaption className="eyebrow absolute bottom-4 left-5">Fifty layers to every centimetre</figcaption>
          </figure>
        </div>
        <article className="max-w-[60ch] text-[17px] leading-relaxed text-ink-2 md:pt-10">
          <p>
            We design and make personal pieces for homes and gifts: name plates for a new house, lamps that reveal a family photo when lit, idols for the car or the pooja room, and simple useful things that make a home work better.
          </p>
          <p className="mt-4">
            Every piece starts as a digital model and is built on a 3D printer in fine layers, a fifth of a millimetre at a time, in our studio in {brand.city.split(",")[0]}. Then it is cleaned, checked and packed by hand.
          </p>
          <p className="mt-4">
            Because we make to order, we can add your name, change the size or print a part you designed yourself. And if anything is not right when it arrives, we make it right.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-ink">Shop the collection <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/custom" className="btn btn-ghost">Request a custom piece</Link>
          </div>
        </article>
      </div>
      <ol className="mt-24 grid border-t border-ink md:grid-cols-3">
        {VALUES.map((v, i) => (
          <li key={v.t} className="border-b border-line py-8 md:border-b-0 md:pr-10" data-reveal="up" data-delay={String(i * 0.08)}>
            <span className="num display text-[2.2rem] text-gold">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="display mt-3 text-[1.9rem]">{v.t}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{v.d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
