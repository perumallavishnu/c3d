import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { AdminForm, Field, Check } from "@/components/admin/AdminForm";
import { ConfirmButton } from "@/components/admin/Toggle";
import { saveProduct, deleteProduct } from "@/app/actions/admin";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const isNew = id === "new";
  const [p, categories] = await Promise.all([
    isNew ? null : db.product.findUnique({ where: { id }, include: { variants: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!isNew && !p) notFound();
  const variantsText = p?.variants.map((v) => `${v.label} | ${v.pricePaise / 100} | ${v.stock}`).join("\n") ?? "";

  return (
    <div className="max-w-3xl">
      <Link href="/admin/products" className="text-sm text-muted hover:text-ink">All products</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold tracking-tight">{isNew ? "New product" : p!.name}</h1>
        {p ? <Link href={`/p/${p.slug}`} className="text-sm font-semibold text-accent" target="_blank">View in shop</Link> : null}
      </div>
      {saved ? <p className="mt-2 text-sm font-medium text-ok">Created. Add photos and set it Live when ready.</p> : null}

      <AdminForm action={saveProduct} className="mt-6 rounded-2xl border border-line bg-card p-6">
        {p ? <input type="hidden" name="id" value={p.id} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" defaultValue={p?.name} required className="sm:col-span-2" />
          <div className="field sm:col-span-2">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" className="input" rows={4} defaultValue={p?.description} placeholder="What it is, size, finish, what's in the box." />
          </div>
          <div className="field">
            <label htmlFor="categoryId">Category</label>
            <select id="categoryId" name="categoryId" className="input" defaultValue={p?.categoryId}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="status">Visibility</label>
            <select id="status" name="status" className="input" defaultValue={p?.status ?? "DRAFT"}>
              <option value="DRAFT">Hidden (draft)</option>
              <option value="ACTIVE">Live in shop</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <Field label="Price (₹)" name="price" inputMode="decimal" defaultValue={p ? p.pricePaise / 100 : ""} required hint="Used when there are no options below." />
          <Field label="Compare-at price (₹, optional)" name="compare" inputMode="decimal" defaultValue={p?.comparePaise ? p.comparePaise / 100 : ""} hint="Shown struck through to show a discount." />
          <Field label="Ready stock" name="stock" type="number" min={0} defaultValue={p?.stock ?? 0} />
          <Field label="Days to print when not in stock" name="leadDays" type="number" min={0} defaultValue={p?.leadDays ?? 3} />
          <Field label="Material" name="material" defaultValue={p?.material ?? "PLA"} />
          <Field label="Packed weight (g)" name="weightGrams" type="number" defaultValue={p?.weightGrams ?? 100} hint="For courier rate calculation." />
        </div>

        <div className="field">
          <label htmlFor="variants">Options (one per line: Label | price | ready stock)</label>
          <textarea id="variants" name="variants" className="input font-mono text-sm" rows={4} defaultValue={variantsText} placeholder={"Small 10 cm | 349 | 3\nLarge 20 cm | 899 | 0"} />
          <p className="hint">Leave empty for a single-price product.</p>
        </div>

        <div className="grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-2">
          <Check label="Can be printed to order when out of stock" name="madeToOrder" defaultChecked={p?.madeToOrder ?? true} />
          <Check label="Feature in the shop (shown first)" name="featured" defaultChecked={p?.featured} />
          <Check label="Customer types text (name, number)" name="personalizable" defaultChecked={p?.personalizable} />
          <span />
          <Field label="Text field label" name="personalizationLabel" defaultValue={p?.personalizationLabel ?? ""} placeholder="Name on the plate" />
          <Field label="Max characters" name="personalizationMax" type="number" defaultValue={p?.personalizationMax ?? 20} />
        </div>

        <div className="field">
          <span className="label">Photos</span>
          {p?.images.length ? (
            <div className="flex flex-wrap gap-3">
              {p.images.map((src) => (
                <label key={src} className="relative block">
                  <span className="relative block size-24 overflow-hidden rounded-xl border border-line"><Image src={src} alt="" fill sizes="96px" className="object-cover" /></span>
                  <span className="mt-1 flex items-center gap-1.5 text-xs"><input type="checkbox" name="keepImage" value={src} defaultChecked className="accent-[var(--color-accent)]" /> keep</span>
                </label>
              ))}
            </div>
          ) : null}
          <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="text-sm" />
          <p className="hint">JPG, PNG or WebP, up to 5 MB each, 8 photos max. Square photos on a plain background look best. The first photo is the cover.</p>
        </div>
      </AdminForm>

      {p ? (
        <div className="mt-6">
          <ConfirmButton label="Delete product" confirmText="Delete this product? If it has past orders it will be archived instead, so invoices stay correct." action={async () => { "use server"; await deleteProduct(p.id); }} />
        </div>
      ) : null}
    </div>
  );
}
