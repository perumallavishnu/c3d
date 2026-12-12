import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";

// Razorpay calls this server-to-server. It is the source of truth even if the customer closes the tab.
// Set it up in Razorpay Dashboard > Webhooks with events: payment.captured, order.paid.
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, sig)) return new NextResponse("bad signature", { status: 400 });

  const eventId = req.headers.get("x-razorpay-event-id") ?? "";
  const evt = JSON.parse(raw) as { event: string; payload: { payment?: { entity: { id: string; order_id: string; amount: number; status: string } } } };

  if (eventId) {
    const seen = await db.paymentEvent.findUnique({ where: { id: eventId } });
    if (seen) return NextResponse.json({ ok: true, duplicate: true });
  }

  const pay = evt.payload.payment?.entity;
  if ((evt.event === "payment.captured" || evt.event === "order.paid") && pay?.status === "captured") {
    const order = await db.order.findUnique({ where: { razorpayOrderId: pay.order_id } });
    if (order) await markOrderPaid(order.id, pay.id, pay.amount);
  }
  if (eventId) await db.paymentEvent.create({ data: { id: eventId, type: evt.event } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
