import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { StatusPill } from "@/components/StatusPill";
import { Toggle } from "@/components/admin/Toggle";
import { setProductStatus } from "@/app/actions/admin";

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const products = await db.product.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : {},
    include: { category: true, variants: true },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-tight">Products</h1>
        <div className="flex gap-2">
          <form><input name="q" defaultValue={q} className="input min-h-10 w-48" placeholder="Search" aria-label="Search products" /></form>
          <Link href="/admin/products/new" className="btn btn-primary min-h-10">Add product</Link>
        </div>
      </div>
      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-card">
        {products.map((p) => {
          const stock = p.variants.length ? p.variants.reduce((s, v) => s + v.stock, 0) : p.stock;
          return (
            <li key={p.id} className="grid grid-cols-[48px_1fr_auto] items-center gap-4 p-3 sm:grid-cols-[48px_1fr_120px_90px_auto]">
              <div className="relative size-12 overflow-hidden rounded-lg bg-paper-2">{p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" /> : <span className="layers absolute inset-0" />}</div>
              <div className="min-w-0">
                <Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>
                <p className="text-xs text-muted">{p.category.name} · {p.variants.length ? `${p.variants.length} options` : "single"} · <StatusPill status={p.status} /></p>
              </div>
              <span className="num hidden text-sm sm:block">{rupees(p.variants.length ? Math.min(...p.variants.map((v) => v.pricePaise)) : p.pricePaise)}</span>
              <span className="num hidden text-sm text-muted sm:block">{stock} ready</span>
              <Toggle on={p.status === "ACTIVE"} labelOn="Live" labelOff={p.status === "ARCHIVED" ? "Archived" : "Hidden"} action={async (next) => { "use server"; await setProductStatus(p.id, next ? "ACTIVE" : "DRAFT"); }} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
