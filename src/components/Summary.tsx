import { rupees } from "@/lib/money";
import type { Totals } from "@/lib/pricing";

export function Summary({ t, freeOver }: { t: Totals; freeOver: number }) {
  const gap = freeOver - (t.subtotalPaise - t.discountPaise);
  return (
    <dl className="grid gap-2.5 text-[15px]">
      <div className="flex justify-between"><dt className="text-muted">Items</dt><dd className="num">{rupees(t.subtotalPaise)}</dd></div>
      {t.discountPaise > 0 ? (
        <div className="flex justify-between text-ok"><dt>Discount {t.couponCode ? `(${t.couponCode})` : ""}</dt><dd className="num">− {rupees(t.discountPaise)}</dd></div>
      ) : null}
      <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="num">{t.subtotalPaise === 0 ? "–" : t.shippingPaise === 0 ? "Free" : rupees(t.shippingPaise)}</dd></div>
      <div className="flex justify-between">
        <dt className="text-muted">Service and payment charge</dt>
        <dd className="num">{t.servicePaise ? rupees(t.servicePaise) : "–"}</dd>
      </div>
      <div className="mt-1 flex justify-between border-t border-line pt-3 text-[17px] font-bold"><dt>Total</dt><dd className="num">{rupees(t.totalPaise)}</dd></div>
      {t.taxIncludedPaise > 0 ? <p className="hint">Includes GST of {rupees(t.taxIncludedPaise)}</p> : null}
      {t.subtotalPaise > 0 && t.shippingPaise > 0 && gap > 0 ? <p className="hint">Add {rupees(gap)} more for free shipping.</p> : null}
    </dl>
  );
}
