// Starter catalogue. Prices are suggestions based on filament + print time + packing; adjust in /admin.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const r = (rupees: number) => Math.round(rupees * 100);

const categories = [
  { slug: "name-plates", name: "Name plates", blurb: "For doors, desks and shop counters. Telugu or English.", sortOrder: 1 },
  { slug: "keychains", name: "Keychains", blurb: "Names, initials, bike numbers, tiny idols.", sortOrder: 2 },
  { slug: "lamps", name: "Lithophane lamps", blurb: "Your photo, hidden in the plastic until the light comes on.", sortOrder: 3 },
  { slug: "idols", name: "Idols", blurb: "Ganesha, Venkateswara, Hanuman and more, from pocket to pooja-room size.", sortOrder: 4 },
  { slug: "desk-and-wall", name: "Desk and wall", blurb: "Planters, organisers, wall art, pen stands.", sortOrder: 5 },
  { slug: "home-helpers", name: "Home helpers", blurb: "Clips, hooks, bowls, cable tidies. Small fixes for every house.", sortOrder: 6 },
  { slug: "stamps-bookmarks", name: "Stamps and bookmarks", blurb: "Custom rubber-stamp blanks, signature stamps, bookmarks.", sortOrder: 7 },
];

type P = {
  cat: string; name: string; slug: string; price: number; compare?: number; description: string;
  personal?: string; max?: number; variants?: [string, number, number][]; featured?: boolean; stock?: number; material?: string; grams?: number; lead?: number; gift?: boolean;
};

const products: P[] = [
  { cat: "name-plates", slug: "family-door-name-plate", gift: true, name: "Family door name plate", price: 649, compare: 799, featured: true, personal: "Family name", max: 24, grams: 260, lead: 4,
    description: "Two-colour raised letters on a 25 × 10 cm plate. Telugu, English or both. Comes with screws and double-sided tape.",
    variants: [["Classic 25 × 10 cm", 649, 0], ["Large 35 × 14 cm", 949, 0]] },
  { cat: "name-plates", slug: "desk-name-block", name: "Desk name block", price: 349, personal: "Name and title", max: 30, grams: 120,
    description: "A weighted wedge for office desks and reception counters. Matte black with a choice of letter colour." },
  { cat: "keychains", slug: "name-keychain", name: "Name keychain", price: 149, featured: true, personal: "Name", max: 12, grams: 12, stock: 0,
    description: "Bold two-layer name tag on a steel ring. Light enough for school bags, strong enough for bike keys.",
    variants: [["Red on white", 149, 0], ["Gold silk on black", 179, 0], ["Glow in the dark", 199, 0]] },
  { cat: "keychains", slug: "bike-number-keychain", gift: true, name: "Bike number plate keychain", price: 199, personal: "Registration number", max: 13, grams: 15,
    description: "A tiny copy of your number plate, in the AP or TS style. Good gift for a new bike." },
  { cat: "lamps", slug: "lithophane-moon-lamp", gift: true, name: "Photo moon lamp", price: 1299, compare: 1499, featured: true, grams: 180, lead: 5,
    description: "Your photo printed inside a moon-textured sphere. It looks plain by day and shows the picture when lit. USB powered, warm white LED. Upload the photo after ordering on WhatsApp or email.",
    variants: [["10 cm", 1299, 0], ["15 cm", 1899, 0]] },
  { cat: "lamps", slug: "lithophane-frame-lamp", gift: true, name: "Photo frame lamp", price: 999, grams: 220, lead: 5,
    description: "A flat lithophane panel in a wooden-look stand with a warm LED base. Rectangle, heart or round.",
    variants: [["Rectangle 15 × 10 cm", 999, 0], ["Heart 14 cm", 1099, 0], ["Round 14 cm", 1099, 0]] },
  { cat: "lamps", slug: "god-photo-lamp", gift: true, name: "God photo lamp", price: 1099, grams: 200, lead: 5,
    description: "Your favourite photo of Balaji, Ganesha, Sai Baba or your family deity, hidden in a lithophane panel that glows when the warm LED base is on. Send the photo on WhatsApp or email after ordering; we check it and share a preview first.",
    variants: [["Rectangle 15 × 10 cm", 1099, 0], ["Arch 18 × 12 cm", 1399, 0]] },
  { cat: "idols", slug: "ganesha-idol", gift: true, name: "Lotus Ganesha idol", price: 299, featured: true, material: "PLA Silk", grams: 60,
    description: "Seated Ganesha on a lotus base in silk gold. Smooth finish, no paint to chip. The car dashboard size is printed in heat-resistant PETG so it does not soften in a parked car; the other sizes are silk PLA for indoors.",
    variants: [["Car dashboard 7 cm (PETG)", 299, 6], ["Desk 12 cm", 649, 2], ["Pooja room 20 cm", 1599, 0], ["Hall 30 cm", 3499, 0]] },
  { cat: "idols", slug: "venkateswara-idol", gift: true, name: "Venkateswara Swamy idol", price: 449, material: "PLA Silk", grams: 80,
    description: "Standing Srinivasa with detailed crown and namam. Gold silk, optional two-tone hand-painted finish on request.",
    variants: [["10 cm", 449, 0], ["18 cm", 1199, 0], ["28 cm", 2899, 0]] },
  { cat: "desk-and-wall", slug: "self-watering-planter", name: "Self-watering mini planter", price: 399, grams: 140,
    description: "Two-part planter with a water reservoir, sized for money plant and succulents. Water once a week." },
  { cat: "desk-and-wall", slug: "honeycomb-desk-organiser", name: "Honeycomb desk organiser", price: 549, grams: 210,
    description: "Hexagon cups that click together. Pens, brushes, phone stand. Start with 4, add more later." },
  { cat: "home-helpers", slug: "bag-clips-set", name: "Bag clips, set of 8", price: 199, stock: 20, grams: 60,
    description: "Spring-free clips that keep snacks, rice and coffee fresh. Strong PETG, dishwasher safe on the top rack.", material: "PETG" },
  { cat: "home-helpers", slug: "spiral-fruit-bowl", name: "Spiral fruit bowl", price: 749, grams: 320,
    description: "A vase-mode spiral bowl with a wide ribbed body. Not for hot food or water; perfect for fruit and keys." },
  { cat: "home-helpers", slug: "cable-tidy-set", name: "Cable tidy set", price: 149, stock: 30, grams: 25, material: "TPU",
    description: "Six flexible wraps for chargers and earphones. TPU bends without snapping." },
  { cat: "stamps-bookmarks", slug: "custom-name-bookmark", gift: true, name: "Name bookmark", price: 129, personal: "Name or quote", max: 18, grams: 8,
    description: "Thin, flexible, and the name stands out in relief. Good return gifts for birthdays." },
  { cat: "stamps-bookmarks", slug: "signature-stamp", name: "Signature stamp body", price: 449, personal: "Shop or doctor name", max: 30, grams: 40, lead: 4,
    description: "A self-designed stamp handle with your text in reverse relief. Use with any ink pad." },
];

async function main() {
  await db.storeSetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1, announcement: "Free shipping across India on orders above ₹999" } });

  const catIds: Record<string, string> = {};
  for (const c of categories) {
    const row = await db.category.upsert({ where: { slug: c.slug }, update: {}, create: c });
    catIds[c.slug] = row.id;
  }

  const ids: Record<string, string> = {};
  for (const p of products) {
    const row = await db.product.upsert({
      where: { slug: p.slug },
      update: { gift: Boolean(p.gift) },
      create: {
        slug: p.slug,
        name: p.name,
        description: p.description,
        categoryId: catIds[p.cat],
        pricePaise: r(p.price),
        comparePaise: p.compare ? r(p.compare) : null,
        status: "ACTIVE",
        stock: p.stock ?? 0,
        madeToOrder: true,
        leadDays: p.lead ?? 3,
        personalizable: Boolean(p.personal),
        personalizationLabel: p.personal ?? null,
        personalizationMax: p.max ?? 20,
        material: p.material ?? "PLA",
        weightGrams: p.grams ?? 100,
        featured: Boolean(p.featured),
        gift: Boolean(p.gift),
        images: [],
        variants: p.variants ? { create: p.variants.map(([label, price, stock], i) => ({ label, pricePaise: r(price), stock, sortOrder: i })) } : undefined,
      },
    });
    ids[p.slug] = row.id;
  }

  if ((await db.section.count()) === 0) {
    const s1 = await db.section.create({ data: { title: "Most gifted this month", subtitle: "Our most loved pieces this season", kind: "HANDPICKED", sortOrder: 1 } });
    await db.sectionProduct.createMany({
      data: ["family-door-name-plate", "lithophane-moon-lamp", "name-keychain", "ganesha-idol"].map((slug, i) => ({ sectionId: s1.id, productId: ids[slug], sortOrder: i })),
    });
    await db.section.create({ data: { title: "Idols for the pooja room", subtitle: "Silk gold, no paint to chip", kind: "CATEGORY", categoryId: catIds["idols"], sortOrder: 2 } });
    await db.section.create({ data: { title: "Small fixes for the house", kind: "CATEGORY", categoryId: catIds["home-helpers"], sortOrder: 3 } });
  }

  if ((await db.banner.count()) === 0) {
    await db.banner.create({
      data: {
        eyebrow: "Sankranti 2027",
        title: "Name plates for the new year, 15% off",
        body: "Order by 8 January for delivery before the festival. Use code SANKRANTI15.",
        ctaLabel: "Shop name plates",
        ctaHref: "/shop/name-plates",
        tone: "marigold",
        active: true,
        startsAt: new Date("2026-12-01"),
        endsAt: new Date("2027-01-16"),
      },
    });
    await db.coupon.upsert({
      where: { code: "SANKRANTI15" },
      update: {},
      create: { code: "SANKRANTI15", percentOff: 15, minOrderPaise: r(499), active: true, endsAt: new Date("2027-01-16") },
    });
    await db.coupon.upsert({ where: { code: "FIRSTPRINT" }, update: {}, create: { code: "FIRSTPRINT", flatOffPaise: r(50), minOrderPaise: r(299), maxUses: 200, active: true } });
  }
  console.log(`Seeded ${categories.length} categories, ${products.length} products.`);
}

main().finally(() => db.$disconnect());
