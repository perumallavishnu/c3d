import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { OnboardingForm } from "./OnboardingForm";

export const metadata: Metadata = { title: "Your details", robots: { index: false } };

export default async function Onboarding({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const user = await requireUser("/onboarding");
  const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  if (user.name && user.phone) redirect(dest);
  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <h1 className="display text-[clamp(2.3rem,1.8rem+2vw,3.4rem)]">Nearly there</h1>
      <p className="mt-3 text-ink-2">Signed in as {user.email}. Two details and you are ready to order.</p>
      <OnboardingForm defaultName={user.name ?? ""} next={dest} />
    </div>
  );
}
