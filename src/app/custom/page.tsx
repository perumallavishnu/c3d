import type { Metadata } from "next";
import { getUser } from "@/lib/session";
import { MATERIALS } from "@/lib/stl";
import { QuoteForm } from "./QuoteForm";
import { brand } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Custom orders",
  description: "Upload an STL, 3MF, OBJ or STEP file and get an instant estimate for 3D printing in PLA, PETG or TPU. Made in our studio, delivered across India.",
};

export default async function Custom() {
  const user = await getUser();
  const materials = Object.entries(MATERIALS).map(([key, m]) => ({ key, label: m.label }));
  const account = user && user.name && user.phone ? "ready" : user ? "phone" : "guest";
  return (
    <div className="mx-auto grid max-w-[1320px] gap-10 px-[var(--gutter)] pt-12 lg:grid-cols-[1fr_1.1fr] lg:gap-x-12 lg:pt-16">
      <div className="max-w-lg lg:col-start-1 lg:row-start-1">
        <p className="eyebrow">Custom orders</p>
        <h1 className="display mt-4 text-[clamp(2.6rem,1.6rem+3.6vw,4.8rem)]" data-split="lines" data-intro>Your design, <em>made for you.</em></h1>
        <p className="mt-6 text-[17px] leading-relaxed text-ink-2">
          Upload any 3D model. An STL file gets an estimated price straight away, without signing in. Our team then checks wall thickness, supports and orientation, and confirms the final price within one working day.
        </p>
      </div>
      <div className="rounded-[var(--radius-card)] border border-line bg-card p-5 md:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
        <h2 className="display mb-5 text-[1.9rem]">Your model</h2>
        <QuoteForm materials={materials} account={account} />
      </div>
      <dl className="grid max-w-lg content-start gap-5 border-t border-ink pt-6 text-[15px] lg:col-start-1 lg:row-start-2">
          <div><dt className="font-semibold">Files we take</dt><dd className="text-muted">STL, 3MF, OBJ, STEP, up to 50&nbsp;MB</dd></div>
          <div><dt className="font-semibold">Largest single piece</dt><dd className="text-muted">25 × 21 × 21&nbsp;cm. Bigger models are split and joined.</dd></div>
          <div><dt className="font-semibold">No file?</dt><dd className="text-muted">Email a sketch or photo with measurements to <a className="link inline-block py-1" href={`mailto:${brand.email}`}>{brand.email}</a>. We can model it for a small design fee.</dd></div>
          <div><dt className="font-semibold">Your file stays private</dt><dd className="text-muted">Only you and the studio can download it. We never sell or reuse customer designs.</dd></div>
      </dl>
    </div>
  );
}
