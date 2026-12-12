import { db } from "@/lib/db";
import { rupees } from "@/lib/money";
import { AdminForm, Field, Check } from "@/components/admin/AdminForm";
import { Toggle } from "@/components/admin/Toggle";
import { saveCoupon, toggleCoupon } from "@/app/actions/admin";

export default async function AdminCoupons() {
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Coupons</h1>
      {coupons.length ? (
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 font-medium">Code</th><th className="py-2 font-medium">Off</th><th className="hidden py-2 font-medium sm:table-cell">Min order</th><th className="py-2 font-medium">Used</th><th className="hidden py-2 font-medium sm:table-cell">Ends</th><th /></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-b border-line">
                <td className="num py-3 font-semibold">{c.code}</td>
                <td className="num py-3">{c.percentOff ? `${c.percentOff}%` : rupees(c.flatOffPaise ?? 0)}</td>
                <td className="num hidden py-3 sm:table-cell">{rupees(c.minOrderPaise)}</td>
                <td className="num py-3">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                <td className="hidden py-3 text-muted sm:table-cell">{c.endsAt ? c.endsAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "–"}</td>
                <td className="py-3 text-right"><Toggle on={c.active} labelOn="On" labelOff="Off" action={async (v) => { "use server"; await toggleCoupon(c.id, v); }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <h2 className="mt-10 font-semibold">Create or update a code</h2>
      <AdminForm action={saveCoupon} resetOnOk className="mt-3 rounded-2xl border border-line bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Code" name="code" required placeholder="DIWALI10" />
          <Field label="Percent off" name="percentOff" type="number" min={1} max={90} />
          <Field label="or flat ₹ off" name="flatOff" inputMode="decimal" />
          <Field label="Minimum order ₹" name="minOrder" inputMode="decimal" defaultValue="0" />
          <Field label="Max uses (blank = unlimited)" name="maxUses" type="number" />
          <div className="flex items-end"><Check label="Active" name="active" defaultChecked /></div>
          <Field label="Starts" name="startsAt" type="date" />
          <Field label="Ends" name="endsAt" type="date" />
        </div>
      </AdminForm>
    </div>
  );
}
