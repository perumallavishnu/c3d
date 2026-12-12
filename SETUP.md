# Setup

## Run it on your PC

```powershell
npm install
copy .env.example .env               # then fill in what you have; see below
npx prisma db push                   # create the tables in your database
npm run db:seed                      # starter categories, 15 products, a banner and 2 coupons
npm run dev                          # http://localhost:3100
```

No database yet? `npx prisma dev -n c3d -d` starts a local Postgres and prints a URL. Put it in both
`DATABASE_URL` and `DIRECT_URL`.

With `DEV_LOGIN="1"` in `.env` the login page also shows an instant developer login (only on your own
computer; production builds switch it off). Sign in with an email listed in `ADMIN_EMAILS` to get the
Admin tab.

What works without keys, so you can test everything first:
- **No Razorpay keys:** checkout runs in dev payment mode and asks you to confirm a simulated payment.
- **No Resend key:** every email (including sign-in links) is saved as an HTML file in `storage/outbox/`.
  Open the newest file and click the link to sign in.
- **No Google keys:** the Google button is hidden; email sign-in still works.

## 1. Database: Neon

1. Open your project at console.neon.tech and click **Connect**.
2. Copy the connection string **with "Connection pooling" on** (the host contains `-pooler`): that is `DATABASE_URL`.
3. Turn pooling off and copy again: that is `DIRECT_URL`.
4. Put both in `.env`, then run `npx prisma db push` and `npm run db:seed` once.

The site uses the pooled URL; schema changes (`db push`) use the direct one.

## 2. Sign in with Google

1. console.cloud.google.com: create a project (for example "C3D store").
2. **APIs & Services > OAuth consent screen**: External, app name "C3D", your support email, your
   domain under Authorized domains, scopes `email`, `profile`, `openid`. Then **Publish app** so anyone
   can sign in (no Google review is needed for these basic scopes).
3. **APIs & Services > Credentials > Create credentials > OAuth client ID**, type Web application.
   - Authorized JavaScript origins: `https://YOUR-DOMAIN` and `http://localhost:3100`
   - Authorized redirect URIs: `https://YOUR-DOMAIN/api/auth/callback/google` and
     `http://localhost:3100/api/auth/callback/google`
4. Copy the Client ID and secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

## 3. Sign in by email (and every other email)

1. resend.com: create an account (3,000 emails a month free).
2. **Domains > Add domain**, enter your domain, and add the DNS records it shows (SPF, DKIM, and
   optionally DMARC) at your domain registrar. Wait until it says Verified.
3. **API Keys > Create**, with sending access: that is `RESEND_API_KEY`.
4. Set `EMAIL_FROM="C3D <hello@YOUR-DOMAIN>"` and `EMAIL_REPLY_TO` to the inbox you read.

Without a verified domain, Resend only delivers to your own address, so customers would not get their
sign-in links.

## 4. The rest

| Value | Where |
|---|---|
| `AUTH_SECRET` | run `npx auth secret`, or any 32+ random characters |
| `AUTH_URL`, `NEXT_PUBLIC_SITE_URL` | your real address, e.g. `https://c3d.in` |
| `ADMIN_EMAILS` | the Google or email address you will sign in with as the owner |
| Razorpay keys | dashboard.razorpay.com > Account & Settings > API keys. Test keys work at once; live keys after KYC. Webhook: `https://YOUR-DOMAIN/api/razorpay/webhook`, events `payment.captured` and `order.paid`, with a secret you choose (`RAZORPAY_WEBHOOK_SECRET`) |
| Cloudflare R2 (`S3_*`) | dash.cloudflare.com > R2: create a bucket, allow public access for photos, create an API token with read and write |
| `CRON_SECRET` | any long random string; then on cron-job.org call `GET https://YOUR-DOMAIN/api/cron/reminders` hourly with header `Authorization: Bearer <CRON_SECRET>` |
| Brand details | `src/lib/brand.ts`: legal name, support email, WhatsApp number (turns on the chat button), Instagram |

## Put it online

The app is a standard Node server (`npm run build`, `npm start`).

- **Vercel**: import the GitHub repo, paste the environment variables, deploy. The free Hobby plan is
  for non-commercial use, so a shop needs Pro.
- **Railway or Render** (about $5-7/month): build `npx prisma db push && npm run build`, start `npm start`.

Production needs R2 configured: hosting disks are wiped on every deploy, so uploads cannot live on disk.

## Security model

- **Prices only come from the database.** The browser sends product ids, quantities and a coupon code.
  Totals are computed in `src/lib/pricing.ts` and stored on the order before payment. The signed-out
  cart cookie holds only ids and quantities, and is re-priced from the database every time.
- **Payment is verified three times:** Razorpay's HMAC signature (constant-time compare), a lookup of the
  payment on Razorpay's API (must be captured, INR, exact amount), and the signed webhook. Marking paid
  is idempotent.
- **No passwords are stored.** Google must report the email as verified; email links work once, expire
  in 30 minutes and are rate-limited per address. Accounts are linked by verified email, so one person
  keeps one account whichever way they sign in.
- **Admin is checked on the server for every action**, and the role comes only from `ADMIN_EMAILS`.
- **Users only see their own data.** Every order, quote, address, cart, wishlist and review query is
  scoped by the signed-in user id. Reviews require a delivered order of that product.
- **Uploads:** size limits, magic-byte checks, random names, private 3D files.
- **Rate limits** on cart, checkout, sign-in emails, contact form, reviews, estimates and uploads; the
  contact form also has a hidden honeypot field.
- **Headers:** strict Content-Security-Policy, HSTS, no framing, nosniff.

Before going live: Razorpay live keys, `DEV_LOGIN` empty, long random `AUTH_SECRET` and `CRON_SECRET`,
real `AUTH_URL` and `NEXT_PUBLIC_SITE_URL`, then rebuild.
