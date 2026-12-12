import { db } from "@/lib/db";
import { AdminForm, Field, Check } from "@/components/admin/AdminForm";
import { Toggle } from "@/components/admin/Toggle";
import { saveCategory, toggleCategory } from "@/app/actions/admin";

export default async function AdminCategories() {
  const cats = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Categories</h1>
      <p className="mt-2 text-sm text-muted">Hiding a category hides it from the shop menu and its page.</p>
      <div className="mt-6 grid gap-3">
        {cats.map((c) => (
          <details key={c.id} className="rounded-2xl border border-line bg-card p-4">
            <summary className="flex cursor-pointer items-center justify-between gap-3">
              <span><span className="font-semibold">{c.name}</span> <span className="num text-xs text-muted">{c._count.products} products</span></span>
              <Toggle on={c.visible} action={async (v) => { "use server"; await toggleCategory(c.id, v); }} />
            </summary>
            <AdminForm action={saveCategory} className="mt-4">
              <input type="hidden" name="id" value={c.id} />
              <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                <Field label="Name" name="name" id={`n-${c.id}`} defaultValue={c.name} required />
                <Field label="Order" name="sortOrder" id={`o-${c.id}`} type="number" defaultValue={c.sortOrder} />
                <Field label="Short description" name="blurb" id={`b-${c.id}`} defaultValue={c.blurb ?? ""} className="sm:col-span-2" />
              </div>
              <Check label="Visible" name="visible" defaultChecked={c.visible} />
            </AdminForm>
          </details>
        ))}
      </div>
      <h2 className="mt-10 font-semibold">New category</h2>
      <AdminForm action={saveCategory} resetOnOk className="mt-3 rounded-2xl border border-line bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
          <Field label="Name" name="name" required />
          <Field label="Order" name="sortOrder" type="number" defaultValue={10} />
          <Field label="Short description" name="blurb" className="sm:col-span-2" />
        </div>
        <Check label="Visible" name="visible" defaultChecked />
      </AdminForm>
    </div>
  );
}
