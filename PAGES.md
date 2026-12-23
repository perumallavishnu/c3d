# Page checklist

Every page of the store, who can open it, and what was checked. "Phone" means checked at 375 px wide with no sideways scrolling. Last full pass: 2026-12-23.

## Shopper pages

| Page | Who | What it does | Desktop | Phone |
|---|---|---|---|---|
| `/` Home | everyone | Hero, category grid with Gifts, Trending, Gifts row, In every box, New in the studio, custom orders | ✓ | ✓ |
| Header search (every page) | everyone | Results while typing (products and categories). Before typing: recent searches (remove one or clear all), recently viewed, popular. Keyboard: arrows, Enter, Escape | ✓ | ✓ |
| Shop menu (every page) | everyone | Every category with a picture, Gifts card, custom link. Phone: menu drawer | ✓ | ✓ |
| `/shop`, `/shop/[category]` | everyone | Product grid with sort and "ready to ship" filter | ✓ | ✓ |
| `/gifts` | everyone | Gift ideas by type (photo, god, name) plus a custom gift tile | ✓ | ✓ |
| `/p/[slug]` Product | everyone | Options, personalised text, add to cart, wishlist, share, reviews, more like this, recently viewed | ✓ | ✓ |
| `/search?q=` | everyone | Full results, saved to recent searches | ✓ | ✓ |
| `/cart` | everyone | Guest cart (moves to the account at sign-in), coupons, select items to pay for, recently viewed when empty | ✓ | ✓ |
| `/checkout` | signed in, with name and phone | Address, totals worked out on the server, Razorpay payment | ✓ | ✓ |
| `/account` | signed in | Orders, quotes, addresses, sign out | ✓ | ✓ |
| `/account/orders/[id]` | owner only | Progress bar, invoice, buy again, pay an unpaid order, cancel an unpaid order, ask to cancel a paid order, refund note | ✓ | ✓ |
| `/invoice/[id]` | owner or admin | Printable invoice with GST split; save as PDF from the print dialog | ✓ | ✓ |
| `/track` | everyone | Order status with order number and delivery phone (no address shown), rate limited | ✓ | ✓ |
| `/wishlist` | signed in | Saved products | ✓ | ✓ |
| `/custom`, `/custom/new`, `/account/quotes/[id]` | everyone / signed in | Upload a 3D file, instant estimate, quote, pay for an accepted quote | ✓ | ✓ |
| `/login`, `/login/check-email`, `/onboarding` | everyone | Google or email link (no passwords), then name and phone | ✓ | ✓ |
| `/waitlist` | everyone, before launch | Countdown and sign-up (only when `PRELAUNCH_UNTIL` is set) | ✓ | ✓ |
| `/about`, `/help`, `/contact`, `/legal/*` | everyone | Story, FAQ, contact form, policies | ✓ | ✓ |

## Admin pages (role checked in the database on every request)

| Page | What it does | Desktop | Phone |
|---|---|---|---|
| `/admin` Today | Sales today and last 30 days, change against the 30 days before, average order, new customers, unpaid checkouts, daily sales chart, best sellers, cancel requests, what to print and ship, quotes to price, low stock | ✓ | ✓ |
| `/admin/orders` | Filters (active, to print, cancel requests, unpaid, delivered, cancelled, all), search by number, name, phone or email, CSV export by date | ✓ | ✓ |
| `/admin/orders/[id]` | Status, courier and tracking (emails the customer), refund in full or in part through Razorpay, accept or decline a cancel request, check an unpaid order with Razorpay, invoice, packing slip, history | ✓ | ✓ |
| `/admin/orders/[id]/slip` | Packing checklist including the in-the-box extras and the waitlist gift, plus a cut-out address label | ✓ | ✓ |
| `/admin/payments` | Received, refunds, unpaid checkouts (check with Razorpay or cancel), Razorpay webhook events, 30-day totals | ✓ | ✓ |
| `/admin/customers`, `/admin/customers/[id]` | Search, spend and order count, addresses, quotes, block or unblock | ✓ | ✓ |
| `/admin/products`, `/admin/products/[id]` | Add and edit products, options, prices, stock, photos, status | ✓ | ✓ |
| `/admin/categories`, `/admin/sections`, `/admin/banners`, `/admin/coupons` | Catalogue, home page shelves, banners, discount codes | ✓ | ✓ |
| `/admin/quotes`, `/admin/messages`, `/admin/reviews`, `/admin/waitlist` | Custom quotes, contact messages, reviews, waitlist sign-ups with CSV | ✓ | ✓ |
| `/admin/activity` | Read-only log of every admin action with email and IP | ✓ | ✓ |
| `/admin/settings` | Shipping, free shipping limit, service fee, GST, announcement | ✓ | ✓ |

## Security checks (all passed in the 2026-12-23 pass)

- [x] Signed-out visitors opening `/admin`, `/account`, `/invoice` or the CSV export are sent to sign-in.
- [x] A signed-in customer opening `/admin` is sent home; the CSV export answers "not found".
- [x] A customer cannot open someone else's order or invoice ("not found").
- [x] A Razorpay webhook with a wrong signature is refused (400) before anything is read.
- [x] Payments are trusted only after the signature matches, Razorpay's own API confirms the payment, and the amount equals the order total. Each order is marked paid once.
- [x] Refunds need the word REFUND typed, can never exceed what was paid, and are logged.
- [x] Orders can be set to Refunded only by actually sending a refund.
- [x] Blocked customers are refused at sign-in and treated as signed out everywhere.
- [x] Throwaway email services cannot open accounts or join the waitlist.
- [x] Rate limits on sign-in emails (per address and per connection), waitlist, contact, tracking, cart, checkout, estimates and search.
- [x] Optional Cloudflare Turnstile human check on email sign-in, waitlist, contact and tracking (set the two keys in `.env`).
- [x] Every admin sign-in and admin action is written to the activity log.
- [x] CSV export cells that start with `=`, `+`, `-` or `@` are escaped so spreadsheets do not run them as formulas.
- [x] Security headers: content security policy, no framing, HSTS in production.

## Owner to do before launch

- Turn on 2-step verification on the Google account in `ADMIN_EMAILS`: it is the key to the admin.
- Add the Razorpay webhook (events: payment.captured, order.paid, payment.failed, refund.processed, refund.failed) with a secret in `RAZORPAY_WEBHOOK_SECRET`.
- Create a Turnstile widget for the domain and set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
