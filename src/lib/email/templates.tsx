import * as React from "react";
import { Body, Button, Container, Head, Hr, Html, Preview, Section, Text, Row, Column } from "@react-email/components";
import type { ContactMessage, Order, OrderItem, Quote, User } from "@prisma/client";
import { brand } from "@/lib/brand";
import { rupees } from "@/lib/money";

const c = brand.colors;
const site = brand.siteUrl;

const s = {
  body: { backgroundColor: c.stone, margin: 0, padding: "24px 0", fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif", color: c.ink },
  card: { backgroundColor: "#FFFFFF", border: `1px solid ${c.line}`, borderRadius: 14, maxWidth: 560, padding: "32px 32px 24px" },
  h1: { fontSize: 24, lineHeight: "30px", fontWeight: 700, margin: "20px 0 8px", letterSpacing: "-0.01em" },
  p: { fontSize: 15, lineHeight: "24px", margin: "0 0 14px", color: c.ink },
  muted: { fontSize: 13, lineHeight: "20px", color: c.muted, margin: 0 },
  btn: { backgroundColor: c.ink, color: "#FFFFFF", borderRadius: 2, padding: "12px 20px", fontSize: 15, fontWeight: 600, textDecoration: "none" },
  label: { fontSize: 12, color: c.muted, margin: "0 0 2px", textTransform: "uppercase" as const, letterSpacing: "0.04em" },
  cell: { fontSize: 14, lineHeight: "20px", margin: 0 },
};

function Shell({ preview, children }: { preview: string; children: React.ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={s.body}>
        <Container style={s.card}>
          <Section>
            {/* The logo as text: email apps rarely load web fonts, so this falls back to a system mono and sans. */}
            <div style={{ display: "inline-block", color: c.ink, lineHeight: 1 }}>
              <div style={{ fontFamily: "'Iosevka Charon Mono', Consolas, 'Courier New', monospace", fontSize: 30, fontWeight: 300 }}>{brand.name.split(" ")[0]}</div>
              <div style={{ fontFamily: "'Inria Sans', 'Helvetica Neue', Arial, sans-serif", fontSize: 12, letterSpacing: "0.28em", marginTop: 4 }}>{brand.name.split(" ").slice(1).join(" ").toUpperCase()}</div>
            </div>
          </Section>
          {children}
          <Hr style={{ borderColor: c.line, margin: "28px 0 16px" }} />
          <Text style={s.muted}>
            {brand.name}, {brand.city}. Reply to this email and a member of the studio will answer within one working day.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

type FullOrder = Order & { items: OrderItem[]; user?: User };

function Items({ order }: { order: FullOrder }) {
  return (
    <Section style={{ margin: "8px 0" }}>
      {order.items.map((it) => (
        <Row key={it.id} style={{ borderBottom: `1px solid ${c.line}` }}>
          <Column style={{ padding: "10px 0" }}>
            <Text style={{ ...s.cell, fontWeight: 600 }}>
              {it.name} × {it.quantity}
            </Text>
            {it.variantLabel ? <Text style={s.muted}>{it.variantLabel}</Text> : null}
            {it.personalization ? <Text style={s.muted}>Text: “{it.personalization}”</Text> : null}
          </Column>
          <Column align="right" style={{ padding: "10px 0", width: 110 }}>
            <Text style={s.cell}>{rupees(it.unitPaise * it.quantity)}</Text>
          </Column>
        </Row>
      ))}
    </Section>
  );
}

function SumRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <Row>
      <Column>
        <Text style={{ ...s.cell, color: bold ? c.ink : c.muted, fontWeight: bold ? 700 : 400, padding: "3px 0" }}>{label}</Text>
      </Column>
      <Column align="right">
        <Text style={{ ...s.cell, fontWeight: bold ? 700 : 400, padding: "3px 0" }}>{value}</Text>
      </Column>
    </Row>
  );
}

function Totals({ order }: { order: FullOrder }) {
  return (
    <Section style={{ marginTop: 6 }}>
      <SumRow label="Items" value={rupees(order.subtotalPaise)} />
      {order.discountPaise > 0 ? <SumRow label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`− ${rupees(order.discountPaise)}`} /> : null}
      <SumRow label="Shipping" value={order.shippingPaise === 0 ? "Free" : rupees(order.shippingPaise)} />
      <SumRow label="Service and payment charge" value={rupees(order.servicePaise)} />
      <SumRow label="Total paid" value={rupees(order.totalPaise)} bold />
      {order.taxIncludedPaise > 0 ? <Text style={s.muted}>Includes GST of {rupees(order.taxIncludedPaise)}.</Text> : null}
    </Section>
  );
}

// ---------------- Customer emails ----------------

/** Magic link for email sign-up and sign-in. The link works once and expires in 30 minutes. */
export function SignInEmail({ url }: { url: string }) {
  return (
    <Shell preview={`Your ${brand.name} sign-in link`}>
      <Text style={s.h1}>Sign in to {brand.name}</Text>
      <Text style={s.p}>Tap the button to sign in. If you are new, this also creates your account. The link works once and expires in 30 minutes.</Text>
      <Button href={url} style={s.btn}>
        Sign in
      </Button>
      <Text style={{ ...s.muted, marginTop: 18 }}>Did not ask for this? You can ignore this email; nobody can sign in without the link.</Text>
    </Shell>
  );
}

export function WaitlistEmail({ name }: { name: string }) {
  const at = process.env.PRELAUNCH_UNTIL ? new Date(process.env.PRELAUNCH_UNTIL) : null;
  const when = at && !Number.isNaN(at.getTime()) ? at.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" }) : null;
  return (
    <Shell preview={`You're on the list, ${name}. Your launch gift is saved.`}>
      <Text style={s.h1}>You&rsquo;re on the list, {name}.</Text>
      <Text style={s.p}>
        {when ? `The shop opens on ${when}. ` : "The shop opens soon. "}We will email you the moment the doors open.
      </Text>
      <Text style={s.p}>
        Your launch gift is saved: order with this email in the first 48 hours and we add an extra gift to your box, on top of the stickers and the tiny printed friend every order gets.
      </Text>
      <Text style={{ ...s.muted, marginTop: 18 }}>Did not sign up? Reply to this email and we will remove you.</Text>
    </Shell>
  );
}

export function WelcomeEmail({ name }: { name: string }) {
  return (
    <Shell preview={`Welcome to ${brand.name}, ${name}.`}>
      <Text style={s.h1}>Hello {name}, your account is ready.</Text>
      <Text style={s.p}>
        Thanks for joining {brand.name}. Everything here is printed to order in our small studio in Bhimavaram: name plates, keychains, lamps, idols, and useful bits for the home.
      </Text>
      <Text style={s.p}>Have a 3D file of your own? Upload it and we will send you a price within a day.</Text>
      <Button href={`${site}/shop`} style={s.btn}>
        Browse the shop
      </Button>
      <Text style={{ ...s.muted, marginTop: 18 }}>Or send a model for a quote: {site}/custom</Text>
    </Shell>
  );
}

export function OrderPlacedEmail({ order }: { order: FullOrder }) {
  return (
    <Shell preview={`Order ${order.number} is confirmed. Total ${rupees(order.totalPaise)}.`}>
      <Text style={s.h1}>Thank you. Your order is in the print queue.</Text>
      <Text style={s.p}>
        We received {rupees(order.totalPaise)} for order <b>{order.number}</b>. Most pieces are printed within 2 to 4 days; we email you the tracking number the day it ships.
      </Text>
      <Text style={s.label}>Invoice</Text>
      <Text style={s.muted}>
        {order.number} · {order.paidAt ? order.paidAt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""} · Payment ref {order.razorpayPaymentId}
      </Text>
      <Items order={order} />
      <Totals order={order} />
      <Text style={{ ...s.label, marginTop: 18 }}>Shipping to</Text>
      <Text style={s.cell}>
        {order.shipName}, {order.shipLine1}
        {order.shipLine2 ? `, ${order.shipLine2}` : ""}, {order.shipCity}, {order.shipState} {order.shipPincode}. Phone {order.shipPhone}
      </Text>
      <Section style={{ marginTop: 22 }}>
        <Button href={`${site}/account/orders/${order.id}`} style={s.btn}>
          View or print invoice
        </Button>
      </Section>
    </Shell>
  );
}

export function PaymentReminderEmail({ order }: { order: FullOrder }) {
  return (
    <Shell preview={`Order ${order.number} is waiting for payment.`}>
      <Text style={s.h1}>Your order is saved, the payment did not go through.</Text>
      <Text style={s.p}>
        Order <b>{order.number}</b> for {rupees(order.totalPaise)} is still waiting. If the payment failed or the window closed, you can finish it in one tap. Nothing was charged twice.
      </Text>
      <Items order={order} />
      <Button href={`${site}/account/orders/${order.id}`} style={s.btn}>
        Complete payment
      </Button>
    </Shell>
  );
}

export function CartReminderEmail({ name, items }: { name: string; items: { name: string; quantity: number }[] }) {
  return (
    <Shell preview="You left something in your cart.">
      <Text style={s.h1}>{name}, your cart is still here.</Text>
      <Text style={s.p}>We kept these for you:</Text>
      {items.map((it, i) => (
        <Text key={i} style={s.cell}>
          · {it.name} × {it.quantity}
        </Text>
      ))}
      <Section style={{ marginTop: 18 }}>
        <Button href={`${site}/cart`} style={s.btn}>
          Go to cart
        </Button>
      </Section>
    </Shell>
  );
}

export function ShippedEmail({ order }: { order: FullOrder }) {
  return (
    <Shell preview={`Order ${order.number} has shipped.`}>
      <Text style={s.h1}>It is packed and on its way.</Text>
      <Text style={s.p}>
        Order <b>{order.number}</b> left the studio today{order.courier ? ` with ${order.courier}` : ""}.
        {order.trackingNumber ? (
          <>
            {" "}
            Tracking number: <b>{order.trackingNumber}</b>.
          </>
        ) : null}
      </Text>
      {order.trackingUrl ? (
        <Button href={order.trackingUrl} style={s.btn}>
          Track the parcel
        </Button>
      ) : null}
      <Text style={{ ...s.muted, marginTop: 18 }}>Printed parts are packed in paper and card. Please record a short video while opening, it helps if anything arrives damaged.</Text>
    </Shell>
  );
}

export function DeliveredEmail({ order }: { order: FullOrder }) {
  return (
    <Shell preview="Delivered. Thank you for buying from a small studio.">
      <Text style={s.h1}>Delivered. Thank you, {order.shipName.split(" ")[0]}.</Text>
      <Text style={s.p}>
        Every order keeps the printers running in Bhimavaram, so this one genuinely matters to us. If the piece is not right, reply within 7 days and we will fix it.
      </Text>
      <Text style={s.p}>A photo of it in its new home, with a tag, would make our week.</Text>
      <Button href={`${site}/account/orders/${order.id}`} style={s.btn}>
        See your order
      </Button>
    </Shell>
  );
}

export function OrderCancelledEmail({ order, refunded }: { order: FullOrder; refunded: boolean }) {
  return (
    <Shell preview={`Order ${order.number} was ${refunded ? "refunded" : "cancelled"}.`}>
      <Text style={s.h1}>Order {order.number} was {refunded ? "refunded" : "cancelled"}.</Text>
      <Text style={s.p}>
        {refunded
          ? `${rupees(order.totalPaise)} is on its way back to your original payment method. Banks usually take 5 to 7 working days.`
          : "No payment was taken for this order."}
      </Text>
      {order.notes ? <Text style={s.p}>Note from us: {order.notes}</Text> : null}
    </Shell>
  );
}

export function QuoteReceivedEmail({ quote }: { quote: Quote }) {
  return (
    <Shell preview={`We got your file ${quote.fileName}.`}>
      <Text style={s.h1}>We got your model. A price is coming.</Text>
      <Text style={s.p}>
        Quote <b>{quote.number}</b>: {quote.fileName}, {quote.quantity} piece{quote.quantity > 1 ? "s" : ""} in {quote.material} ({quote.color}).
        {quote.estimatePaise ? ` The automatic estimate is about ${rupees(quote.estimatePaise)}; we check the file by hand before confirming.` : ""}
      </Text>
      <Text style={s.p}>You will get a final price within one working day.</Text>
    </Shell>
  );
}

export function QuoteReadyEmail({ quote }: { quote: Quote }) {
  return (
    <Shell preview={`Your quote ${quote.number} is ready: ${quote.quotedPaise ? rupees(quote.quotedPaise) : ""}`}>
      <Text style={s.h1}>Your quote is ready.</Text>
      <Text style={s.p}>
        Printing <b>{quote.fileName}</b> ({quote.quantity} × {quote.material}, {quote.color}) costs <b>{quote.quotedPaise ? rupees(quote.quotedPaise) : ""}</b>, plus shipping.
      </Text>
      {quote.adminMessage ? <Text style={s.p}>Note: {quote.adminMessage}</Text> : null}
      {quote.expiresAt ? <Text style={s.muted}>Valid until {quote.expiresAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}.</Text> : null}
      <Section style={{ marginTop: 18 }}>
        <Button href={`${site}/account/quotes/${quote.id}`} style={s.btn}>
          Accept and pay
        </Button>
      </Section>
    </Shell>
  );
}

// ---------------- Owner emails ----------------

export function AdminNewOrderEmail({ order }: { order: FullOrder }) {
  return (
    <Shell preview={`New order ${order.number}: ${rupees(order.totalPaise)}`}>
      <Text style={s.h1}>New paid order: {rupees(order.totalPaise)}</Text>
      <Text style={s.p}>
        {order.number} from {order.shipName} ({order.shipPhone}), {order.shipCity}.
      </Text>
      <Items order={order} />
      <Button href={`${site}/admin/orders/${order.id}`} style={s.btn}>
        Open in admin
      </Button>
    </Shell>
  );
}

export function AdminNewQuoteEmail({ quote, customer }: { quote: Quote; customer: User }) {
  return (
    <Shell preview={`New quote request ${quote.number}`}>
      <Text style={s.h1}>New file to price</Text>
      <Text style={s.p}>
        {customer.name} ({customer.phone}) uploaded {quote.fileName}. {quote.quantity} × {quote.material}, {quote.color}, {quote.quality}, {quote.infillPercent}% infill.
        {quote.volumeCm3 ? ` Volume ${quote.volumeCm3.toFixed(1)} cm³.` : ""}
      </Text>
      <Button href={`${site}/admin/quotes/${quote.id}`} style={s.btn}>
        Price it
      </Button>
    </Shell>
  );
}


// ---------------- Store notifications ----------------

export function ContactMessageEmail({ m }: { m: ContactMessage }) {
  return (
    <Shell preview={`Message from ${m.name}`}>
      <Text style={s.h1}>New message from the contact form</Text>
      <Text style={s.p}>
        <strong>{m.name}</strong> · {m.email}
        {m.phone ? ` · ${m.phone}` : ""}
        {m.orderRef ? ` · order ${m.orderRef}` : ""}
      </Text>
      <Text style={{ ...s.p, whiteSpace: "pre-wrap" }}>{m.message}</Text>
      <Button href={`mailto:${m.email}`} style={s.btn}>
        Reply to {m.name.split(" ")[0]}
      </Button>
      <Text style={{ ...s.muted, marginTop: 18 }}>Also saved in Admin › Messages.</Text>
    </Shell>
  );
}

export function RefundEmail({ order, amountPaise }: { order: FullOrder; amountPaise: number }) {
  return (
    <Shell preview={`${rupees(amountPaise)} refunded for order ${order.number}.`}>
      <Text style={s.h1}>We have refunded {rupees(amountPaise)}.</Text>
      <Text style={s.p}>
        This is for order {order.number}. The money goes back to the card, UPI or bank account you paid with. Banks usually take 5 to 7 working days to show it.
      </Text>
      {order.notes ? <Text style={s.p}>Note from us: {order.notes}</Text> : null}
    </Shell>
  );
}

export function AdminCancelRequestEmail({ order, reason }: { order: FullOrder; reason: string }) {
  return (
    <Shell preview={`Cancellation request for ${order.number}`}>
      <Text style={s.h1}>{order.shipName} asked to cancel {order.number}.</Text>
      <Text style={s.p}>Reason: {reason || "not given"}. Total paid: {rupees(order.totalPaise)}.</Text>
      <Button href={`${site}/admin/orders/${order.id}`} style={s.btn}>
        Review in admin
      </Button>
    </Shell>
  );
}
