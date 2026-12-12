const MAP: Record<string, [string, string]> = {
  PENDING_PAYMENT: ["Awaiting payment", "bg-marigold-soft text-warn"],
  PAID: ["Paid, in queue", "bg-indigo-soft text-indigo"],
  PRINTING: ["Printing", "bg-indigo-soft text-indigo"],
  SHIPPED: ["Shipped", "bg-leaf-soft text-leaf"],
  DELIVERED: ["Delivered", "bg-leaf-soft text-ok"],
  CANCELLED: ["Cancelled", "bg-paper-2 text-muted"],
  REFUNDED: ["Refunded", "bg-paper-2 text-muted"],
  SUBMITTED: ["Being priced", "bg-marigold-soft text-warn"],
  QUOTED: ["Price ready", "bg-accent-soft text-accent-ink"],
  ACCEPTED: ["Paid", "bg-leaf-soft text-ok"],
  REJECTED: ["Not printable", "bg-paper-2 text-muted"],
  EXPIRED: ["Expired", "bg-paper-2 text-muted"],
  DRAFT: ["Draft", "bg-paper-2 text-muted"],
  ACTIVE: ["Live", "bg-leaf-soft text-ok"],
  ARCHIVED: ["Archived", "bg-paper-2 text-muted"],
};

export function StatusPill({ status }: { status: string }) {
  const [label, cls] = MAP[status] ?? [status, "bg-paper-2 text-muted"];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span>;
}
