import { db } from "@/lib/db";
import { AdminForm, Field, Check } from "@/components/admin/AdminForm";
import { Toggle, ConfirmButton } from "@/components/admin/Toggle";
import { saveSection, toggleSection, deleteSection } from "@/app/actions/admin";
import type { Section, SectionProduct } from "@prisma/client";

const d = (x: Date | null) => (x ? x.toISOString().slice(0, 10) : "");

function SectionFields({ s, categories, products }: { s?: Section & { products: SectionProduct[] }; categories: { id: string; name: string }[]; products: { id: string; name: string }[] }) {
  const picked = new Set(s?.products.map((p) => p.productId));
  const k = s?.id ?? "new";
  return (
    <>
      {s ? <input type="hidden" name="id" value={s.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" name="title" id={`title-${k}`} defaultValue={s?.title} required />
        <Field label="Subtitle" name="subtitle" id={`sub-${k}`} defaultValue={s?.subtitle ?? ""} />
        <div className="field">
          <label htmlFor={`kind-${k}`}>Fill with</label>
          <select id={`kind-${k}`} name="kind" className="input" defaultValue={s?.kind ?? "HANDPICKED"}>
            <option value="HANDPICKED">Products I pick</option>
            <option value="CATEGORY">A whole category</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor={`cat-${k}`}>Category (if whole category)</label>
          <select id={`cat-${k}`} name="categoryId" className="input" defaultValue={s?.categoryId ?? ""}>
            <option value="">–</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <Field label="Order on page" name="sortOrder" id={`sort-${k}`} type="number" defaultValue={s?.sortOrder ?? 0} />
        <div className="flex items-end">
          <Check label="Visible" name="visible" defaultChecked={s?.visible ?? true} />
        </div>
        <Field label="Show from (optional)" name="startsAt" id={`from-${k}`} type="date" defaultValue={d(s?.startsAt ?? null)} />
        <Field label="Hide after (optional)" name="endsAt" id={`to-${k}`} type="date" defaultValue={d(s?.endsAt ?? null)} />
      </div>
      <details className="rounded-xl bg-paper p-3">
        <summary className="cursor-pointer text-sm font-semibold">Picked products ({picked.size})</summary>
        <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {products.map((p) => (
            <label key={p.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="productIds" value={p.id} defaultChecked={picked.has(p.id)} className="accent-[var(--color-accent)]" />
              {p.name}
            </label>
          ))}
        </div>
      </details>
    </>
  );
}

export default async function AdminSections() {
  const [sections, categories, products] = await Promise.all([
    db.section.findMany({ orderBy: { sortOrder: "asc" }, include: { products: true } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ where: { status: "ACTIVE" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Homepage sections</h1>
      <p className="mt-2 text-sm text-muted">Shelves on the homepage. Hide one with the switch, or schedule it for a festival with dates.</p>
      <div className="mt-6 grid gap-4">
        {sections.map((s) => (
          <details key={s.id} className="rounded-2xl border border-line bg-card p-5">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <span className="font-semibold">
                {s.sortOrder}. {s.title}
              </span>
              <Toggle
                on={s.visible}
                action={async (v) => {
                  "use server";
                  await toggleSection(s.id, v);
                }}
              />
            </summary>
            <AdminForm action={saveSection} className="mt-5">
              <SectionFields s={s} categories={categories} products={products} />
            </AdminForm>
            <ConfirmButton
              className="mt-4"
              label="Delete section"
              confirmText="Delete this section?"
              action={async () => {
                "use server";
                await deleteSection(s.id);
              }}
            />
          </details>
        ))}
      </div>
      <h2 className="mt-10 font-semibold">Add a section</h2>
      <AdminForm action={saveSection} resetOnOk className="mt-3 rounded-2xl border border-line bg-card p-5">
        <SectionFields categories={categories} products={products} />
      </AdminForm>
    </div>
  );
}
