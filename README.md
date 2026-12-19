# C3D WORLD store

Online shop and custom 3D print quoting for **C3D WORLD**, a 3D printing studio in Andhra Pradesh, India.

- **Storefront:** categories, search, sorting and a ready-to-ship filter, products with sizes and finishes, personalised text, dispatch dates
- **Cart:** works before sign-in (saved on the device) and moves into the account at sign-in; select-to-buy, coupons, live totals with shipping and GST
- **Accounts:** sign in or sign up with Google or a one-time email link (no passwords); name and Indian mobile number before the first order; wishlist, saved addresses, order tracking
- **Reviews:** star ratings from verified buyers only (delivered orders), shown in Google results through structured data; the owner can hide any review
- **Custom prints:** customers upload STL / 3MF / OBJ / STEP, get an instant estimate, the owner sends a final quote, the customer pays
- **Payments:** Razorpay, verified three ways on the server (HMAC signature, Razorpay API lookup, webhook)
- **Help:** FAQ page, contact form (saved and emailed to the owner), optional floating WhatsApp button
- **Emails (branded):** sign-in link, welcome, order confirmation and invoice, payment and cart reminders, shipped with tracking, delivered, cancelled or refunded, quote received and ready, plus owner alerts
- **Admin (`/admin`):** today's print queue, orders, quotes, messages, reviews, products, homepage sections, banners, coupons, categories, store settings

Stack: Next.js 15 (App Router), Neon Postgres + Prisma, Auth.js v5, Razorpay, Resend, Cloudflare R2, Tailwind CSS v4, GSAP.

See **[SETUP.md](SETUP.md)** to connect the services and put it online, and **[LAUNCH-GUIDE.md](LAUNCH-GUIDE.md)** for the business side.
