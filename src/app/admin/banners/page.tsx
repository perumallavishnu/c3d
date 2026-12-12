import { db } from "@/lib/db";
import { AdminForm, Field, Check } from "@/components/admin/AdminForm";
import { Toggle, ConfirmButton } from "@/components/admin/Toggle";
import { saveBanner, toggleBanner, deleteBanner } from "@/app/actions/admin";
import { Banner as Preview } from "@/components/Banner";
import type { Banner } from "@prisma/client";

const d = (x: Date | null) => (x ? x.toISOString().slice(0, 10) : "");

function BannerFields({ b }: { b?: Banner }) {
  const k = b?.id ?? "new";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {b ? <input type="hidden" name="id" value={b.id} /> : null}
      <Field label="Small line above (festival name)" name="eyebrow" id={`eb-${k}`} defaultValue={b?.eyebrow ?? ""} placeholder="Diwali 2027" />
      <Field label="Headline" name="title" id={`t-${k}`} defaultValue={b?.title} required />
      <div className="field sm:col-span-2"><label htmlFor={`body-${k}`}>Text</label><textarea id={`body-${k}`} name="body" className="input" defaultValue={b?.body ?? ""} /></div>
      <Field label="Button text" name="ctaLabel" id={`cl-${k}`} defaultValue={b?.ctaLabel ?? ""} placeholder="Shop lamps" />
      <Field label="Button link" name="ctaHref" id={`ch-${k}`} defaultValue={b?.ctaHref ?? ""} placeholder="/shop/lamps" />
      <div className="field">
        <label htmlFor={`tone-${k}`}>Colour</label>
        <select id={`tone-${k}`} name="tone" className="input" defaultValue={b?.tone ?? "clay"}>
          <option value="clay">Clay (everyday)</option>
          <option value="marigold">Marigold (Sankranti, Ugadi, Diwali)</option>
          <option value="indigo">Indigo night (Diwali, Christmas)</option>
          <option value="leaf">Leaf (Vinayaka Chavithi, eco)</option>
        </select>
      </div>
      <Field label="Order" name="sortOrder" id={`so-${k}`} type="number" defaultValue={b?.sortOrder ?? 0} />
      <Field label="Starts (optional)" name="startsAt" id={`s-${k}`} type="date" defaultValue={d(b?.startsAt ?? null)} />
      <Field label="Ends (optional)" name="endsAt" id={`e-${k}`} type="date" defaultValue={d(b?.endsAt ?? null)} hint="It disappears by itself after this date." />
      <div className="field sm:col-span-2">
        <label htmlFor={`img-${k}`}>Image (optional)</label>
        <input id={`img-${k}`} type="file" name="image" accept="image/jpeg,image/png,image/webp" className="text-sm" />
        {b?.imageUrl ? <Check label="Remove current image" name="removeImage" /> : null}
      </div>
      <Check label="Active" name="active" defaultChecked={b?.active ?? true} />
    </div>
  );
}

export default async function AdminBanners() {
  const banners = await db.banner.findMany({ orderBy: [{ active: "desc" }, { sortOrder: "asc" }] });
  const now = new Date();
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Offer banners</h1>
      <p className="mt-2 text-sm text-muted">Shown on the homepage under the hero. Set dates and a festival banner turns itself on and off.</p>
      <div className="mt-6 grid gap-5">
        {banners.map((b) => {
          const live = b.active && (!b.startsAt || b.startsAt <= now) && (!b.endsAt || b.endsAt >= now);
          return (
            <details key={b.id} className="rounded-2xl border border-line bg-card p-5">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
                <span><span className="font-semibold">{b.title}</span> <span className="text-xs text-muted">{live ? "showing now" : b.active ? "scheduled" : "off"}</span></span>
                <Toggle on={b.active} labelOn="On" labelOff="Off" action={async (v) => { "use server"; await toggleBanner(b.id, v); }} />
              </summary>
              <div className="mt-5"><Preview b={b} /></div>
              <AdminForm action={saveBanner} className="mt-5"><BannerFields b={b} /></AdminForm>
              <ConfirmButton className="mt-4" label="Delete banner" confirmText="Delete this banner?" action={async () => { "use server"; await deleteBanner(b.id); }} />
            </details>
          );
        })}
      </div>
      <h2 className="mt-10 font-semibold">New banner</h2>
      <AdminForm action={saveBanner} resetOnOk className="mt-3 rounded-2xl border border-line bg-card p-5"><BannerFields /></AdminForm>
    </div>
  );
}
