import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { logAdmin } from "@/lib/security";

// Orders as CSV for accounts and GST filing. Admin only (role checked in the database).
export async function GET(req: Request) {
  const user = await getUser();
  if (!user || user.role !== "ADMIN") return new NextResponse("Not found", { status: 404 });
  const url = new URL(req.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const orders = await db.order.findMany({
    where: { paidAt: { not: null, ...(from ? { gte: new Date(from) } : {}), ...(to ? { lt: new Date(new Date(to).getTime() + 864e5) } : {}) } },
    include: { items: true, user: { select: { email: true } } },
    orderBy: { paidAt: "asc" },
  });
  // Cells starting with = + - @ are prefixed so spreadsheet apps never run them as formulas.
  const cell = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const r = (p: number) => (p / 100).toFixed(2);
  const head = ["Order", "Paid at", "Status", "Customer", "Email", "Phone", "City", "State", "Pincode", "Items", "Subtotal", "Discount", "Coupon", "Shipping", "Service", "Total", "GST included", "Refunded", "Razorpay payment"];
  const rows = orders.map((o) => [
    o.number, o.paidAt!.toISOString(), o.status, o.shipName, o.user.email, o.shipPhone, o.shipCity, o.shipState, o.shipPincode,
    o.items.map((i) => `${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""} x${i.quantity}`).join("; "),
    r(o.subtotalPaise), r(o.discountPaise), o.couponCode ?? "", r(o.shippingPaise), r(o.servicePaise), r(o.totalPaise), r(o.taxIncludedPaise), r(o.refundedPaise), o.razorpayPaymentId ?? "",
  ]);
  const csv = [head, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
  await logAdmin(user.email, "orders.export", `${orders.length} orders`, `${from ?? "start"} to ${to ?? "now"}`);
  return new NextResponse("\uFEFF" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="c3d-orders-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
