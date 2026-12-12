"use client";

import { useState } from "react";
import type { Address } from "@prisma/client";
import { AddressPicker } from "@/components/AddressPicker";
import { PayButton } from "@/components/PayButton";
import { startCheckout } from "@/app/actions/checkout";

export function CheckoutClient({ addresses, coupon, defaultName, defaultPhone, total }: { addresses: Address[]; coupon: string | null; defaultName: string; defaultPhone: string; total: string }) {
  const [addressId, setAddressId] = useState<string | null>(addresses[0]?.id ?? null);
  const selected = addressId && addresses.some((a) => a.id === addressId) ? addressId : (addresses[0]?.id ?? null);
  return (
    <div className="mt-3 grid gap-8">
      <AddressPicker addresses={addresses} value={selected} onChange={setAddressId} defaultName={defaultName} defaultPhone={defaultPhone} />
      <div className="max-w-md">
        <PayButton label={`Pay ${total} securely`} disabled={!selected} init={() => startCheckout({ addressId: selected!, couponCode: coupon })} />
        <p className="hint mt-3">Payments are handled by Razorpay. We never see or store your card or UPI details.</p>
      </div>
    </div>
  );
}
