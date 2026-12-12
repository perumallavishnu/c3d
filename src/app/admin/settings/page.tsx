import { getSettings } from "@/lib/settings";
import { AdminForm, Field } from "@/components/admin/AdminForm";
import { saveSettings } from "@/app/actions/admin";

export default async function AdminSettings() {
  const s = await getSettings();
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Store settings</h1>
      <p className="mt-2 text-sm text-muted">These numbers drive every total on the site. Changes apply to new carts immediately; placed orders keep their totals.</p>
      <AdminForm action={saveSettings} className="mt-6 rounded-2xl border border-line bg-card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Shipping fee (₹)" name="shipping" inputMode="decimal" defaultValue={s.shippingPaise / 100} />
          <Field label="Free shipping above (₹)" name="freeOver" inputMode="decimal" defaultValue={s.freeShippingOverPaise / 100} />
          <Field label="Service charge (%)" name="servicePercent" inputMode="decimal" defaultValue={s.servicePercent} hint="Covers the ~2% + GST Razorpay fee." />
          <Field label="Minimum service charge (₹)" name="serviceMin" inputMode="decimal" defaultValue={s.serviceMinPaise / 100} />
          <Field label="GST rate included in prices (%)" name="gstPercent" inputMode="decimal" defaultValue={s.gstPercent} hint="Shown on invoices only when a GSTIN is set." />
          <Field label="GSTIN (leave blank until registered)" name="gstin" defaultValue={s.gstin ?? ""} />
          <Field label="Announcement bar (blank hides it)" name="announcement" defaultValue={s.announcement ?? ""} className="sm:col-span-2" />
        </div>
      </AdminForm>
    </div>
  );
}
