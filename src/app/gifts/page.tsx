import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { ProductCard } from "@/components/ProductCard";
import { Cube } from "@/components/Logo";
import { giftProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Gifts",
  description: "Photo lithophane lamps, god photo lamps, idols and name gifts, made to order and packed to give. Or send us your idea for a custom gift.",
  alternates: { canonical: "/gifts" },
};
export const dynamic = "force-dynamic";

const TYPES = [
  { key: "all", label: "All gifts" },
  { key: "photo", label: "Photo lamps" },
  { key: "god", label: "God photos and idols" },
  { key: "name", label: "With their name" },
] as const;
type TypeKey = (typeof TYPES)[number]["key"];

type GiftItem = Awaited<ReturnType<typeof giftProducts>>[number];
const match: Record<TypeKey, (p: GiftItem) => boolean> = {
  all: () => true,
  photo: (p) => p.category.slug === "lamps" && p.slug !== "god-photo-lamp",
  god: (p) => p.category.slug === "idols" || p.slug === "god-photo-lamp",
  name: (p) => p.personalizable,
};

export default async function Gifts({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const raw = (await searchParams).type;
  const type: TypeKey = TYPES.some((t) => t.key === raw) ? (raw as TypeKey) : "all";
  const all = await giftProducts();
  const items = all.filter(match[type]);
  // The custom tile fills whatever is left of the last row, so the grid never ends in a gap.
  const mobileSpan = items.length % 2 ? "col-span-1" : "col-span-2";
  const deskSpan = ["lg:col-span-4", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"][items.length % 4];

  return (
    <>
      <section className="bg-kraft-soft">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-[var(--gutter)] py-12 md:grid-cols-[1fr_auto] md:items-end md:py-16">
          <div>
            <span className="tape">Gift ready</span>
            <h1 className="display mt-5 max-w-[18ch] text-[length:var(--t-xl)]" data-split="lines" data-intro>
              Gifts that feel <em>made for them</em>
            </h1>
            <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-ink-2">
              A lamp that lights up their photo, their favourite god for the pooja room, their name on the door. Every gift is printed to order, checked by hand and packed in our stamped kraft box.
            </p>
          </div>
          <Cube size={120} className="hidden text-[#3b2f22] md:block" />
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pt-8">
        <nav aria-label="Gift types" className="-mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 [scrollbar-width:none]">
          {TYPES.map((t) => (
            <Link key={t.key} href={t.key === "all" ? "/gifts" : `/gifts?type=${t.key}`} aria-current={t.key === type ? "page" : undefined} className="chip shrink-0" scroll={false}>
              {t.label}
            </Link>
          ))}
        </nav>
        <p className="num mt-5 text-[13px] text-muted">{items.length} {items.length === 1 ? "gift" : "gifts"}</p>

        <div className="mt-4 grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {items.map((p, i) => (
            <ProductCard key={p.id} p={p} level={2} priority={i < 2} />
          ))}
          <Link href="/custom" className={`group ${mobileSpan} ${deskSpan} flex flex-col justify-between rounded-[var(--radius-card)] bg-ink p-6 text-paper md:p-8`}>
            <UploadSimple size={28} weight="light" aria-hidden="true" />
            <span>
              <span className="display mt-8 block text-[clamp(1.8rem,1.4rem+1.4vw,2.6rem)] leading-tight">Have something special in mind?</span>
              <span className="mt-3 block max-w-[46ch] text-[15px] text-paper/75">
                Send a photo, a sketch or a 3D file. Custom lithophanes, idols of your family deity, a model of their bike: we reply with a price within one working day.
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.12em]">
                Ask for a custom gift <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
