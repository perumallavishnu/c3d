import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { brand } from "@/lib/brand";

/** Floating chat button. Shows only when brand.whatsapp has a number. */
export function WhatsAppButton() {
  const wa = brand.whatsapp.replace(/\D/g, "");
  if (!wa) return null;
  const text = encodeURIComponent(`Hello ${brand.name}, I have a question.`);
  return (
    <a
      href={`https://wa.me/${wa}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="wa-float fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-accent text-white shadow-[0_8px_24px_rgba(21,20,18,0.22)] transition-transform duration-300 hover:-translate-y-0.5 hover:bg-accent-ink"
    >
      <WhatsappLogo size={28} weight="fill" aria-hidden="true" />
    </a>
  );
}
