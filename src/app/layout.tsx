import type { Metadata, Viewport } from "next";
import { Inria_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/Header";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { brand } from "@/lib/brand";

// The logo's two voices run the whole site.
// Iosevka Charon Mono (the "C3D"): headings, prices, labels and buttons. Narrow and exact, like a print layer.
// Inria Sans (the "WORLD"): body text and forms. Humanist and warm, easy to read at 16px on cheap screens.
const mono = localFont({
  src: [
    { path: "../fonts/iosevka-charon-mono-300.woff2", weight: "300", style: "normal" },
    { path: "../fonts/iosevka-charon-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/iosevka-charon-mono-500.woff2", weight: "500", style: "normal" },
    { path: "../fonts/iosevka-charon-mono-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mono-brand",
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
});
const sans = Inria_Sans({ subsets: ["latin"], weight: ["300", "400", "700"], style: ["normal", "italic"], variable: "--font-sans-text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl),
  title: { default: `${brand.name}: personalised gifts and home pieces, made to order`, template: `%s · ${brand.name}` },
  description: "Personalised name plates, photo lamps, idols and home pieces, made to order in our studio and delivered across India. Secure checkout, checked by hand.",
  alternates: { canonical: "./" },
  openGraph: { siteName: brand.name, locale: "en_IN", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FBFAF7" };

// Runs before first paint: hidden-until-revealed styles only apply when JS and motion are on.
const flags = `document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: brand.name,
  description: "Custom 3D printed name plates, lamps, idols and home helpers, made to order.",
  url: brand.siteUrl,
  email: brand.email,
  address: { "@type": "PostalAddress", addressLocality: brand.city.split(",")[0].trim(), addressRegion: brand.city.split(",")[1]?.trim(), addressCountry: "IN" },
  areaServed: "IN",
  currenciesAccepted: "INR",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${mono.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body className="min-h-dvh">
        <a className="skip-link" href="#main">Skip to content</a>
        <div id="progress" aria-hidden="true" />
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
        <WhatsAppButton />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <Motion />
      </body>
    </html>
  );
}
