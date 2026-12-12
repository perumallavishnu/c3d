import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { brand } from "@/lib/brand";

// Cormorant Garamond: a high-contrast Garamond for headings, the voice of a fine shop.
// Manrope: a calm geometric sans for body, prices and UI; clear numerals on cheap screens.
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans-text", display: "swap" });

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
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: flags }} />
      </head>
      <body className="min-h-dvh">
        <a className="skip-link" href="#main">Skip to content</a>
        <div id="curtain" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="curtain__bar" />
          ))}
        </div>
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
