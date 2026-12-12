import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/lib/brand";
import { getSettings } from "@/lib/settings";
import { rupees } from "@/lib/money";

export const dynamic = "force-dynamic";

// DRAFTS written for a small Indian D2C business. Have them reviewed before launch
// (Razorpay checks that Terms, Privacy, Refund and Shipping pages exist and match how you work).
const PAGES: Record<string, { title: string; body: [string, string][] }> = {
  shipping: {
    title: "Shipping",
    body: [
      ["Where we ship", "Anywhere in India that our courier partners serve. Remote PIN codes may take longer."],
      ["How long", "Ready-to-ship items leave within 1 working day. Made-to-order and personalised items are printed in 2 to 5 working days, shown on each product. Courier transit is usually 2 to 6 days."],
      ["Cost", "{SHIPPING}"],
      ["Tracking", "You get an email with the courier name and tracking number the day your parcel ships. It also appears in My orders."],
    ],
  },
  refunds: {
    title: "Returns and refunds",
    body: [
      ["Damaged or wrong item", "Email us within 7 days of delivery with photos, and an unboxing video if you have one. We reprint and resend at no cost, or refund the item, your choice."],
      ["Print faults", "If a piece has a print defect (layer separation, missing parts) we replace it."],
      ["Personalised and custom prints", "Items made with your text, photo or file cannot be returned for a change of mind, because they cannot be resold. Faults are still covered."],
      ["Cancellations", "You can cancel any order before printing starts for a full refund. Write to us quickly; we usually start printing within a day."],
      ["Refund timing", `Approved refunds are sent to the original payment method within 2 working days. Banks usually take 5 to 7 working days to show it. Questions: ${brand.email}.`],
    ],
  },
  terms: {
    title: "Terms of service",
    body: [
      ["Who we are", `${brand.legalName}, ${brand.city}, India. Contact: ${brand.email}.`],
      ["Orders", "An order is confirmed when payment succeeds. Prices are in Indian rupees and include applicable taxes. We may cancel and fully refund an order we cannot fulfil."],
      ["Product look", "3D printed items show fine layer lines, and colours vary slightly between filament batches. Photos are representative."],
      ["Your files and text", "You confirm you have the right to print any file, logo, photo or text you send. We refuse files for weapons, counterfeit or infringing items, or anything unlawful."],
      ["Liability", "Our liability is limited to the amount you paid for the item. Printed parts are not certified for safety-critical, food-contact or medical use unless we say so in writing."],
      ["Law", "These terms are governed by the laws of India, with courts in West Godavari district, Andhra Pradesh."],
    ],
  },
  privacy: {
    title: "Privacy policy",
    body: [
      ["What we collect", "Your name, email address (used to sign in), phone number, delivery addresses, orders and files you upload."],
      ["Why", "To deliver orders, send order emails, contact you about custom work, and (only if you opt in) send offers at most twice a month."],
      ["Payments", "Payments are processed by Razorpay. We never receive or store card, UPI or bank details."],
      ["Sharing", "We share your name, phone and address only with the courier delivering your order. We never sell your data."],
      ["Your files", "Uploaded 3D models are stored privately and only used to print your order. Ask us and we delete them."],
      ["Your rights", `You can ask for a copy of your data or for deletion of your account at ${brand.email}. We follow India's Digital Personal Data Protection Act, 2023.`],
    ],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const p = PAGES[(await params).page];
  return p ? { title: p.title } : {};
}

export default async function Legal({ params }: { params: Promise<{ page: string }> }) {
  const p = PAGES[(await params).page];
  if (!p) notFound();
  const s = await getSettings();
  const shipping = `Delivery anywhere in India costs ${rupees(s.shippingPaise)} per order, and is free on orders of ${rupees(s.freeShippingOverPaise)} or more. A small payment-processing charge (${s.servicePercent}%, at least ${rupees(s.serviceMinPaise)}) is shown before you pay. There are no other fees.`;
  return (
    <article className="mx-auto max-w-[70ch] px-4 pt-12">
      <h1 className="display text-[clamp(2.3rem,1.8rem+2vw,3.4rem)]">{p.title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated December 2026</p>
      {p.body.map(([h, t]) => (
        <section key={h} className="mt-8">
          <h2 className="font-semibold">{h}</h2>
          <p className="mt-2 leading-relaxed text-ink-2">{t === "{SHIPPING}" ? shipping : t}</p>
        </section>
      ))}
    </article>
  );
}
