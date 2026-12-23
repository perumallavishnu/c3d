import "server-only";
import { createHmac, timingSafeEqual } from "crypto";

const keyId = () => process.env.RAZORPAY_KEY_ID ?? "";
const keySecret = () => process.env.RAZORPAY_KEY_SECRET ?? "";

export const razorpayConfigured = () => Boolean(keyId() && keySecret());
export const publicKeyId = () => keyId();

function authHeader() {
  return "Basic " + Buffer.from(`${keyId()}:${keySecret()}`).toString("base64");
}

/** Creates the payment order on Razorpay with the amount WE computed. */
export async function createRazorpayOrder(amountPaise: number, receipt: string, notes: Record<string, string>) {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes, payment_capture: 1 }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status}`);
  return (await res.json()) as { id: string; amount: number; currency: string };
}

/** Asks Razorpay directly what happened, instead of trusting anything the browser says. */
export async function fetchPayment(paymentId: string) {
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay payment lookup failed: ${res.status}`);
  return (await res.json()) as { id: string; order_id: string; amount: number; currency: string; status: string };
}

/** All payment attempts for one of our Razorpay orders (to settle orders whose browser callback never came). */
export async function fetchOrderPayments(razorpayOrderId: string) {
  const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpayOrderId)}/payments`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay order lookup failed: ${res.status}`);
  return ((await res.json()) as { items: { id: string; order_id: string; amount: number; currency: string; status: string; method?: string; created_at: number }[] }).items;
}

/** Refunds part or all of a captured payment. Money goes back to the customer's original method. */
export async function refundPayment(paymentId: string, amountPaise: number, notes: Record<string, string>) {
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, speed: "normal", notes }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; status?: string; error?: { description?: string } };
  if (!res.ok || !data.id) throw new Error(data.error?.description ?? `Razorpay refund failed: ${res.status}`);
  return { id: data.id, status: data.status ?? "pending" };
}

function safeEqualHex(a: string, b: string) {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Checkout handler signature: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac("sha256", keySecret()).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}
