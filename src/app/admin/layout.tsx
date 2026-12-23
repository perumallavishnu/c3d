import type { Metadata } from "next";
import { requireAdmin } from "@/lib/session";
import { db } from "@/lib/db";
import { AdminTabs } from "@/components/admin/AdminTabs";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // database role check on every request; non-admins are sent home
  const [toShip, quotes, messages, cancels] = await Promise.all([
    db.order.count({ where: { status: { in: ["PAID", "PRINTING"] } } }),
    db.quote.count({ where: { status: "SUBMITTED" } }),
    db.contactMessage.count({ where: { handled: false } }).catch(() => 0),
    db.order.count({ where: { cancelRequestedAt: { not: null }, status: { in: ["PAID", "PRINTING", "SHIPPED"] } } }),
  ]);
  return (
    <div className="mx-auto max-w-[1320px] px-[var(--gutter)] pb-20 pt-4">
      <AdminTabs badges={{ "/admin/orders": toShip + cancels, "/admin/quotes": quotes, "/admin/messages": messages }} />
      <div className="pt-8">{children}</div>
    </div>
  );
}
