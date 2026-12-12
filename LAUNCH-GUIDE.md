# C3D launch guide

What to do before and after the site goes live, written for a one-person 3D printing studio.
Prices and fees change; check the live pages before you sign up for anything.

## 1. The name and logo

The brand is **C3D**. A short, letter-and-number name is easy to say anywhere, but it is also easy for someone else to already own, so before you print packaging:

1. Search **IP India public search** (ipindiaonline.gov.in, trademark search) for "C3D" in classes **20** (plastic articles), **21** (household items), **11** (lamps), **35** (online retail) and **40** (custom manufacturing / 3D printing). If it is clear, file a trademark in classes 40 and 20 (the government fee is lower for individuals and MSMEs with Udyam).
2. Buy a domain: try `c3d.in`, `c3d.store`, `c3dstudio.in`, `shopc3d.in`. Grab the same Instagram, YouTube and WhatsApp Business name.
3. If `C3D` alone is taken, use **C3D Studio** or **C3D Prints**. The logo works with either.

**The logo** is already in the site: a sphere cut into four printed bands with a brass top layer, next to an uppercase **C3D** wordmark in Cormorant Garamond. It shows printing layer by layer without a printer icon, and works as a one-colour stamp, a sticker and a favicon.
- Colours: ink `#151412` on paper `#FBFAF7`, brass `#A88A52`, emerald `#1F4A3A`.
- Files: `src/app/icon.svg` (app icon), `src/components/Logo.tsx` (mark + wordmark), `src/lib/brand.ts` (name, email, city, WhatsApp, Instagram).

## 2. Paperwork (in this order)

| Step | Cost | Why |
|---|---|---|
| PAN (you have it) + **Udyam registration** (udyamregistration.gov.in) | free | MSME status, cheaper trademark, some bank benefits |
| **Bank current account** in the business name, or a savings account as a sole proprietor | low | Razorpay payouts. Keep shop money separate from salary from day one |
| **GST registration** | free | Selling goods to other states online generally requires GST registration even below the turnover limit. Ask a CA in Bhimavaram to confirm for your case before your first out-of-state order. Once you have a GSTIN, enter it in Admin > Settings and invoices show it |
| **Razorpay KYC** | free | Needs the live site with Terms, Privacy, Refund and Shipping pages (already built), a contact email, and products with prices |
| AP Shops and Establishments registration | small | Only if you rent a shop or hire staff; check with the local municipal office |
| **Your employer's policy** | n/a | Check your Capgemini contract for rules on side businesses before launch |

Have the four policy pages (`/legal/...`) read by someone who knows consumer law. They are drafts that match how the site works.

## 3. Delivery: what to use

Start **prepaid only** (the site has no cash-on-delivery). COD brings returned parcels (RTO) that you pay for both ways, which can eat the margin on ₹150-500 items.

| Option | Best for | Notes |
|---|---|---|
| **Shiprocket** (aggregator) | Recommended start | No monthly fee on the basic plan, one dashboard, it picks the cheapest of many couriers per PIN code, free pickup from your door. Pay per parcel from a wallet. Compare its live rate card for a 500 g box from 534201 |
| **Delhivery direct** | Later, once you ship 100+ parcels a month | Negotiated rates beat aggregators at volume |
| **India Post Speed Post / parcel** | Rural PIN codes and nearby districts | Often the cheapest within AP and to villages private couriers don't serve. Drop at Bhimavaram HPO |
| Hand delivery / Rapido parcel | Bhimavaram town | Same-day local orders; add a "Local pickup" coupon later if demand appears |

Courier price is charged on **volumetric weight** (L × W × H in cm ÷ 5000) when that beats the real weight. A 20 × 15 × 10 cm box counts as 0.6 kg even if it weighs 150 g. Use the smallest box that protects the piece, and keep 3 box sizes.

Shipping is currently a flat ₹60 with free shipping over ₹999 (change in Admin > Settings). Check this against your real Shiprocket average after the first 20 orders.

## 4. Packaging

Keep it paper, simple and on-brand (the site already says "packed in paper, not plastic"):

- **Kraft mailer boxes** in 3 sizes (small keychain/bookmark, medium idol/plate, lamp box). Buy in bundles of 100 on IndiaMART or from a Rajahmundry/Vijayawada box supplier.
- **Honeycomb kraft paper** wrap instead of bubble wrap for idols and lamps.
- **One-colour clay sticker** with the layer mark to seal the box (a custom rubber stamp on plain boxes is even cheaper; you can 3D print the stamp body yourself).
- **Thank-you card** (A6): "Printed for you in Bhimavaram", care instructions, a QR to your Instagram, and a line asking for a photo and a Google review.
- **Care note**: PLA softens around 55 °C. Do not put PLA items on a car dashboard in an Andhra summer; car idols and outdoor items should be printed in PETG or ASA. (The seeded "car dashboard Ganesha" says so; keep that rule.)
- For lamps: test every LED before packing; tape the USB cable.

## 5. Equipment and stock

Your notes say there is no printer yet and that equipment should be paid from earnings. A sensible path that keeps that rule:

1. **Validate before buying.** Put the site live with the catalogue, share it on WhatsApp and Instagram, and collect 10-15 pre-orders or quote requests. Until the printer arrives, either take pre-orders with a stated lead time or have a local print farm print the first jobs at a margin.
2. **First printer**: an enclosed or semi-enclosed CoreXY or a reliable bed-slinger with auto-levelling (Bambu Lab A1 / P1S class, Creality K1 class). A machine with a multi-colour unit makes two-colour name plates and keychains much faster. Check current Indian prices and service support in AP before choosing.
3. **First filament (1 kg each)**: PLA white, black, red, silk gold; PETG black; one glow-in-the-dark. Store in airtight boxes with silica gel (Bhimavaram humidity ruins filament).
4. **Ready stock to print in advance** (sells without personalisation): small silk-gold idols, bag clips, cable tidies, planters, desk organisers. Everything with a name stays made-to-order.
5. Extras: digital calipers, deburring tool, flush cutters, glue stick/PEI sheet, a few USB LED bases for lamps.

## 6. What to sell first (and why it fits Bhimavaram)

| Product | Why it sells here | Margin note |
|---|---|---|
| **Telugu + English name plates** | Gruhapravesam gifts; every new house needs one | High; 2-colour looks premium |
| **Photo lithophane lamps** | Birthday, anniversary, NRI family gifts | Highest perceived value |
| **Ganesha / Venkateswara idols** | Pooja rooms, car dashboards (PETG), Vinayaka Chavithi rush in Aug-Sep | Plan stock 6 weeks before Chavithi |
| **Rangoli / muggulu stencils** | Sankranti muggulu are huge in Godavari districts; reusable stencils are rare | Cheap to print, sells in sets; launch by mid-December |
| **Name keychains, bike number keychains** | Low-price first order; students | Gateway product, small margin |
| **Wedding and function return gifts** | Bulk keychains, mini idols, bookmarks with names | Bulk orders, ask 50% advance |
| **Aqua-farm parts and corporate gifts** | Bhimavaram is an aquaculture hub: custom aerator/pipe clips, prawn-shaped keychains and desk items for aqua companies and feed dealers | B2B, repeat orders |
| **Student project parts** | Engineering colleges in and around Bhimavaram | Pushes the custom-quote service |

Festival calendar to plan banners and stock: Sankranti (Jan), Ugadi (Mar/Apr), Rakhi (Aug), Vinayaka Chavithi (Aug/Sep), Dasara and Diwali (Oct/Nov), Christmas (Dec), wedding seasons. Admin > Banners lets you schedule a banner with start and end dates so it switches itself on and off.

## 7. Content before and after launch

- **Photos first.** Replace the "Photo soon" placeholders: plain paper-coloured background, daylight from a window, the same angle for every product, one photo in a hand for scale. A phone is enough.
- **Reels** (Instagram, YouTube Shorts): printer timelapse of a name appearing layer by layer, a lithophane lamp switching on to reveal the photo, packing an order. Telugu voice or captions. Post 3 a week.
- **Google Business Profile** for "3D printing Bhimavaram" searches; ask every local customer for a review.
- **WhatsApp Business** catalogue that links to the site, plus broadcast lists for festival offers (opt-in only).
- First offers: `FIRSTPRINT` (₹50 off over ₹299) and `SANKRANTI15` are already in Admin > Coupons.

## 8. Technical launch checklist

- [ ] Domain bought, pointed at the host (SETUP.md)
- [ ] Neon database, R2 bucket, Resend domain verified, Google OAuth client
- [ ] Razorpay KYC approved, live keys and webhook secret set, one real ₹10 test order paid and refunded
- [ ] `ADMIN_EMAILS` set to your Gmail; `DEV_LOGIN` empty
- [ ] `brand.ts`: legal business name, WhatsApp number, Instagram handle
- [ ] Real photos on every live product; prices checked against filament + print time + packing + shipping + ~2.4% Razorpay
- [ ] Policy pages reviewed; GSTIN added once registered
- [ ] cron-job.org hourly call to `/api/cron/reminders`
- [ ] Place one order from a friend's phone end to end: sign-in, phone, cart, coupon, pay, emails, ship, delivered email

## 9. Running costs (starting out)

| Item | Approx |
|---|---|
| Domain `.in` | under ₹1,000 a year |
| Hosting (Railway/Render) | about $5-7 a month |
| Database, email, storage | free tiers (Neon, Resend 3,000 emails/month, R2 10 GB) |
| Razorpay | about 2% + GST per payment (the service charge on the site covers this) |
| Shipping | per parcel, charged to the customer |
