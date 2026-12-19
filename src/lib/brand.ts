// One place for the brand. Change these values and the site, logo wordmark, share card,
// page titles, emails and the payment window all follow.
export const brand = {
  name: "C3D WORLD",
  legalName: "C3D WORLD", // TODO: your registered business name (shown on invoices and the footer)
  tagline: "Personal pieces, made to order and finished by hand.",
  city: "Bhimavaram, Andhra Pradesh",
  email: "hello@c3d.in", // TODO: your real support inbox (must match the domain verified in Resend)
  whatsapp: "", // e.g. "919876500000" once you have a business number
  instagram: "", // e.g. "studio.handle"
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100",
  colors: { paper: "#FBFAF7", stone: "#F2EEE6", ink: "#151412", accent: "#1F4A3A", gold: "#A88A52", muted: "#6B655C", line: "#E5DFD4" },
} as const;
