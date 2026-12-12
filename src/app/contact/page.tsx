import type { Metadata } from "next";
import { EnvelopeSimple, MapPin, WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { brand } from "@/lib/brand";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact us", description: `Write to ${brand.name} about an order, a custom 3D print or a bulk gift. We reply within one working day.` };

export default function Contact() {
  const wa = brand.whatsapp.replace(/\D/g, "");
  return (
    <div className="mx-auto grid max-w-[1320px] gap-12 px-[var(--gutter)] pt-12 md:grid-cols-[1fr_1.2fr] md:pt-16">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="display mt-3 text-[length:var(--t-xl)]">Write to the studio</h1>
        <p className="mt-4 max-w-[42ch] text-[16px] leading-relaxed text-ink-2">
          About an order, a custom piece, or gifts for an event. A real person replies within one working day.
        </p>
        <ul className="mt-8 grid gap-4 text-[15px]">
          <li className="flex items-center gap-3">
            <EnvelopeSimple size={20} aria-hidden="true" className="text-accent" />
            <a href={`mailto:${brand.email}`} className="link">{brand.email}</a>
          </li>
          {wa ? (
            <li className="flex items-center gap-3">
              <WhatsappLogo size={20} aria-hidden="true" className="text-accent" />
              <a href={`https://wa.me/${wa}`} className="link" target="_blank" rel="noopener noreferrer">WhatsApp us</a>
            </li>
          ) : null}
          <li className="flex items-center gap-3">
            <MapPin size={20} aria-hidden="true" className="text-accent" />
            <span>{brand.city}</span>
          </li>
        </ul>
      </div>
      <ContactForm />
    </div>
  );
}
