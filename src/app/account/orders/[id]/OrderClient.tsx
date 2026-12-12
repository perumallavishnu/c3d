"use client";

import { Printer } from "@phosphor-icons/react";
import { PayButton } from "@/components/PayButton";
import { resumePayment } from "@/app/actions/checkout";

export function ResumePay({ orderId, total }: { orderId: string; total: string }) {
  return <PayButton label={`Pay ${total}`} init={() => resumePayment(orderId)} />;
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="no-print btn btn-ghost min-h-9 px-3 text-sm">
      <Printer size={16} /> Print
    </button>
  );
}
