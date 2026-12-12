"use client";

import { useState } from "react";
import type { Address } from "@prisma/client";
import { AddressPicker } from "@/components/AddressPicker";
import { PayButton } from "@/components/PayButton";
import { startQuoteCheckout } from "@/app/actions/checkout";

export function QuotePay({ quoteId, addresses, defaultName, defaultPhone }: { quoteId: string; addresses: Address[]; defaultName: string; defaultPhone: string }) {
  const [addressId, setAddressId] = useState<string | null>(addresses[0]?.id ?? null);
  const selected = addressId ?? addresses[0]?.id ?? null;
  return (
    <div className="mt-3 grid gap-6">
      <AddressPicker addresses={addresses} value={selected} onChange={setAddressId} defaultName={defaultName} defaultPhone={defaultPhone} />
      <div className="max-w-sm">
        <PayButton label="Accept and pay" disabled={!selected} init={() => startQuoteCheckout({ quoteId, addressId: selected! })} />
        <p className="hint mt-2">Shipping and the service charge are added on the payment screen total.</p>
      </div>
    </div>
  );
}
