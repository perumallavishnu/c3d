import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";

// Razorpay calls this server-to-server. It is the source of truth even if the customer closes the tab.
// Set it up in Razorpay Dashboard > Webhooks with events: payment.captured, order.paid, payment.failed,
// refund.processed, refund.failed. Requests without a valid signature are refused before anything is read.
type Entity = { id: string; order_id?: string; payment_id?: string; amount: number; status: string };
type Evt = { event: string; payload: { payment?: { entity: Entity }; refund?: { entity: Entity } } };

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > 200_000) return new NextResponse("too large", { status: 413 });
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(raw, sig)) return new NextResponse("bad signature", { status: 400 });

  const eventId = req.headers.get("x-razorpay-event-id") ?? "";
  if (eventId && (await db.paymentEvent.findUnique({ where: { id: eventId } }))) return NextResponse.json({ ok: true, duplicate: true });

  let evt: Evt;
  try {
    evt = JSON.parse(raw) as Evt;
  } catch {
    return new NextResponse("bad json", { status: 400 });
  }

  const pay = evt.payload.payment?.entity;
  const refund = evt.payload.refund?.entity;
  const order = pay?.order_id ? await db.order.findUnique({ where: { razorpayOrderId: pay.order_id } }) : null;

  if ((evt.event === "payment.captured" || evt.event === "order.paid") && pay?.status === "captured" && order) {
    await markOrderPaid(order.id, pay.id, pay.amount);
  }
  if (evt.event === "payment.failed" && order) {
    await db.orderEvent.create({ data: { orderId: order.id, type: "payment failed", detail: pay?.id } });
  }
  if ((evt.event === "refund.processed" || evt.event === "refund.failed") && refund?.id) {
    await db.refund.updateMany({ where: { razorpayRefundId: refund.id }, data: { status: evt.event === "refund.processed" ? "processed" : "failed" } });
  }

  if (eventId) {
    await db.paymentEvent
      .create({ data: { id: eventId, type: evt.event, paymentId: pay?.id ?? refund?.payment_id ?? null, orderRef: order?.number ?? null, amount: (pay ?? refund)?.amount ?? null } })
      .catch(() => null);
  }
  return NextResponse.json({ ok: true });
}
