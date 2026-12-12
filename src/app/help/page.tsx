import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { getSettings } from "@/lib/settings";
import { rupees } from "@/lib/money";

export const metadata: Metadata = {
  title: "Help and FAQ",
  description: `Answers about ordering from ${brand.name}: delivery times and costs, personalised pieces, payments, cancellations, returns and custom 3D prints.`,
};
export const dynamic = "force-dynamic";

export default async function Help() {
  const s = await getSettings();
  const groups: { h: string; qa: [string, React.ReactNode, string][] }[] = [
    {
      h: "Orders and delivery",
      qa: [
        ["How long will my order take?", "Pieces marked ready to ship leave our studio the next working day. Made-to-order and personalised pieces are printed in 2 to 5 working days; each product shows its own date. Courier transit is usually 2 to 6 days.", "Ready pieces ship the next working day; made-to-order pieces in 2 to 5 working days, then 2 to 6 days in transit."],
        ["What does delivery cost?", `${rupees(s.shippingPaise)} per order anywhere in India, and free on orders of ${rupees(s.freeShippingOverPaise)} or more.`, `${rupees(s.shippingPaise)} per order, free above ${rupees(s.freeShippingOverPaise)}.`],
        ["How do I track my parcel?", <>We email the courier name and tracking number the day it ships. You can also see it any time under <Link href="/account" className="link">My orders</Link>.</>, "We email the tracking number when it ships, and it appears under My orders."],
        ["Do I need an account to order?", "You can fill your cart without one. At checkout you sign in with Google or a one-time email link, so we can send order updates and you can track the parcel. No password is ever needed.", "You can browse and fill your cart without one; checkout needs a quick sign-in with Google or an email link."],
      ],
    },
    {
      h: "Personalised and custom pieces",
      qa: [
        ["Can I see my name before it is printed?", "Yes. For names in another script or unusual spellings we confirm the exact text with you before printing.", "Yes, we confirm unusual spellings with you before printing."],
        ["Can you print my own 3D file or idea?", <>Yes. Send an STL, OBJ or 3MF file, or just a sketch and photos, on the <Link href="/custom" className="link">custom orders</Link> page. We reply with a price within one working day.</>, "Yes, send a file or sketch on the custom orders page and we quote within one working day."],
        ["What material do you use?", "Mostly PLA, a plant-based plastic with a clean matte finish, and PETG for pieces that live outdoors or near heat. Fine layer lines are part of the look of a 3D print.", "Mostly PLA, and PETG for outdoor or heat-exposed pieces."],
      ],
    },
    {
      h: "Payments, cancellations and returns",
      qa: [
        ["How can I pay?", "UPI, debit and credit cards, netbanking and wallets, through Razorpay. We never see or store your card or bank details.", "UPI, cards, netbanking and wallets through Razorpay."],
        ["Can I cancel?", "Yes, with a full refund, any time before printing starts. Write to us quickly: we usually start within a day.", "Yes, for a full refund before printing starts."],
        ["What if something arrives damaged?", <>Email us within 7 days of delivery with photos. We reprint and resend at no cost, or refund it. Details are in our <Link href="/legal/refunds" className="link">returns policy</Link>.</>, "Email photos within 7 days and we reprint or refund at no cost."],
      ],
    },
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: groups.flatMap((g) => g.qa.map(([q, , plain]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: plain } }))),
  };

  return (
    <div className="mx-auto grid max-w-[1320px] gap-12 px-[var(--gutter)] pt-12 md:grid-cols-[1fr_2fr] md:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
      <div>
        <p className="eyebrow">Help</p>
        <h1 className="display mt-3 text-[length:var(--t-xl)]">Questions, answered</h1>
        <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-ink-2">Cannot find what you need? Write to us and a real person will answer.</p>
        <Link href="/contact" className="btn btn-ink mt-7">Contact us</Link>
      </div>
      <div className="grid gap-12">
        {groups.map((g) => (
          <section key={g.h}>
            <h2 className="eyebrow border-b border-ink pb-3">{g.h}</h2>
            <div>
              {g.qa.map(([q, a]) => (
                <details key={q} className="group border-b border-line">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                    {q}
                    <span aria-hidden="true" className="text-xl font-light text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-[62ch] pb-5 text-[15.5px] leading-relaxed text-ink-2">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
