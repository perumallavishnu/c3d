import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Gift, Sticker, Cube as CubeIcon } from "@phosphor-icons/react/dist/ssr";
import { Logo, Cube } from "@/components/Logo";
import { StampLine } from "@/components/StampLine";
import { brand } from "@/lib/brand";
import { launchAt } from "@/lib/launch";
import { Countdown } from "./Countdown";
import { WaitlistForm } from "./WaitlistForm";

export const metadata: Metadata = {
  title: "Doors open soon",
  description: `${brand.name} opens soon: name plates, photo lamps, idols and useful pieces, printed to order. Join the list for a launch gift.`,
  alternates: { canonical: "/waitlist" },
};
export const dynamic = "force-dynamic";

export default function Waitlist() {
  const at = launchAt();
  if (at && Date.now() >= at.getTime()) redirect("/");
  const soon = at ? at.getTime() - Date.now() < 7 * 864e5 : false;
  const when = at ? at.toLocaleString("en-IN", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : null;

  return (
    // data-bare hides the shop header and footer while this page is shown (see globals.css).
    <div data-bare className="min-h-dvh bg-kraft-soft">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between px-[var(--gutter)] py-5">
        <Logo height={44} className="text-ink" />
        <span className="tape">{when ? "Opening soon" : "Coming soon"}</span>
      </div>
      <StampLine />
      <div className="mx-auto grid max-w-[1180px] gap-10 px-[var(--gutter)] py-12 md:grid-cols-[1.1fr_1fr] md:items-start md:py-16">
        <div>
          <h1 className="display max-w-[15ch] text-[length:var(--t-xl)]">
            The studio opens <em>{soon ? "this week" : "very soon"}</em>
          </h1>
          <p className="mt-5 max-w-[48ch] text-[17px] leading-relaxed text-ink-2">
            Name plates, photo lamps, idols and useful things for the home, printed to order in {brand.city.split(",")[0]} and sent across India in a box worth opening.
          </p>
          {at ? (
            <div className="mt-8">
              <p className="eyebrow mb-3">Doors open {when}</p>
              <Countdown at={at.toISOString()} />
            </div>
          ) : null}
          <ul className="mt-10 grid gap-4 text-[15px]">
            <li className="flex gap-3"><Gift size={22} weight="light" aria-hidden="true" className="shrink-0" /><span><strong>A launch gift</strong> in your box when you order in the first 48 hours with the email you sign up with.</span></li>
            <li className="flex gap-3"><Sticker size={22} weight="light" aria-hidden="true" className="shrink-0" /><span><strong>Stickers and a tiny printed friend</strong> in every order, always.</span></li>
            <li className="flex gap-3"><CubeIcon size={22} weight="light" aria-hidden="true" className="shrink-0" /><span><strong>First look</strong> at the whole collection before anyone else.</span></li>
          </ul>
        </div>
        <div className="relative">
          <Cube size={84} className="absolute -right-2 -top-10 hidden rotate-6 text-[#3b2f22] md:block" />
          <h2 className="sr-only">Join the waitlist</h2>
          <WaitlistForm />
        </div>
      </div>
    </div>
  );
}
