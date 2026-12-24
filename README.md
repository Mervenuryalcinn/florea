# FLORÉA — Flowers Beyond Time

**🌐 Live demo: [florea-chi.vercel.app](https://florea-chi.vercel.app)**

A premium, 3D-driven e-commerce website for handmade flowers in six crafts: **fabric, knitted, glass, chocolate, brick and chenille**.

---

## Features

| Area | What works |
|---|---|
| **Cinematic homepage** | Scroll story with distinct 3D scenes (fabric, knitted, glass, chocolate), six-craft overview, bestsellers, collections |
| **Shop** | 28 products (22 single-stem flowers + 6 mixed bouquets), search, filters by **material, how to buy, colour, collection, price**, sorting, URL-shareable filters, mobile filter drawer |
| **Ways to buy** | Single stem · bouquet of 5 / 9 / 15 of one flower · ready mixed bouquet · custom bouquet from the studio |
| **Product pages** | Colour options, purchase format, single-stem and bouquet images, **interactive 3D viewer**, care & material details, Product JSON-LD |
| **Bag → bouquet preview** | Everything in the bag is shown **together as one bouquet in 3D**; optional hand-tying of single stems with wrapping and ribbon |
| **AI bouquet photo** | Optional: with `OPENAI_API_KEY` set, signed-in customers can create an AI photo impression (3 per day, server-side prompt) |
| **Bouquet studio** | Mix any flowers and colours, choose wrapping and ribbon, live 3D preview, save design / share link, add to bag |
| **Accounts** | Sign up, sign in, **Google sign-in**, email confirmation, password reset, profile, order history, order details |
| **Checkout** | Address, occasion card, note, **discount code**, **loyalty points**; order saved in the database with **server-side price calculation** |
| **Online payment** | **iyzico Checkout Form** (hosted page — card data never touches the site); callback verified with iyzico, amount checked, order marked paid in the database |
| **Order emails** | Resend: *order received*, *paid*, *shipped* (with tracking), *delivered*, *cancelled* — in the customer’s language |
| **Shipping tracking** | Admin adds carrier, tracking number and optional link; the customer sees them on the order page with a progress bar |
| **Coupons & rewards** | `WELCOME10` (10% off first order) and `FREESHIP` demo codes; 1 point per ₺1 paid, 100 points = ₺5, Silver/Gold/Platinum levels, **+200 points on your birthday** |
| **Verified reviews** | Only customers with a paid order of that product can review; reviews are moderated and show a **Verified buyer** badge and average rating |
| **Gift calendar** | Customers save important dates; a daily job emails a reminder 1/3/7/14 days before |
| **Admin panel** (`/admin`) | Overview, orders (filter/search, status, carrier & tracking, emails), product price / stock / on-sale, coupons, review moderation, inbox (contact, subscriptions, newsletter) |
| **Turkish / English** | TR/EN switch in the header (cookie), translated UI, catalogue, emails and content pages |
| **Wishlist** | Works for guests (on device) and syncs to the account after sign-in |
| **Pages** | Collections + 9 collection pages, Our Story, Artisans, Sustainability, Subscription (request form), FAQ, Contact (form), Privacy (KVKK), Terms |
| **SEO** | Metadata, Open Graph, sitemap with all products, robots.txt, structured data |

### Honest limits
- **Payment, email and the AI photo need your own keys.** Without iyzico keys, orders are saved as *Awaiting payment* (nothing is charged); without Resend, emails are skipped and logged. iyzico runs in **sandbox (test) mode** until you switch `IYZICO_BASE_URL` to live.
- Stock is not automatically restored when an order is cancelled — adjust it in the admin panel.
- **3D flowers are procedural** (generated in code). Product images in `public/catalog` are rendered from the same models, not photographs.
- **Products, artisans and prices are demo data.**
- Brick Flowers are described as built from plastic building bricks; the LEGO® name and logo are not used.

---

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · GSAP · Three.js / React Three Fiber / Drei · Supabase (Postgres + Auth) · Zod

```
src/
  app/                    pages and API routes (shop, cart, checkout, account, auth…)
  components/
    shop/                 product card, filters, product experience, cart, 3D viewer
    three/                homepage story scenes + catalog/ (flower heads, stems, bouquets, studio)
    auth/ layout/ ui/ home/
  lib/
    catalog/              products, materials, collections, pricing, artisans
    store/                cart, wishlist, auth hooks (client)
    supabase/             browser/server clients and config
    i18n/                 TR/EN dictionaries, server getT() and client useT()
    server/               iyzico and email helpers (server-only)
  app/admin/              admin panel (guarded in the layout and in the database)
  middleware.ts           session refresh + protected routes (/account, /checkout, /admin)
supabase/migrations/      schema, prices, checkout/coupon/loyalty/review/reminder functions
scripts/                  catalogue image rendering and price SQL generation
```

### Security model
- Every table uses **Row Level Security**: customers can only read their own profile, orders and wishlist.
- Orders can only be created through the `place_order` database function. It reads prices from `public.products` — the browser sends *what* to buy, never *what it costs*.
- The publishable Supabase key is safe to expose; there is no service-role key in the app.
- **Admin rights** come from `profiles.role = 'admin'`, which customers cannot change (column-level grants). Every admin action is re-checked in the database with `is_admin()`.
- **Payments** are confirmed only by the server callback, after re-fetching the result from iyzico, matching the order id and amount. The confirming function needs a secret whose SHA-256 hash is stored in a private schema.
- Coupons, points and discounts are all calculated inside `place_order`; the browser only sends the code and the number of points.
- The AI route validates input with Zod, builds the prompt on the server, requires sign-in and limits usage.

---

## Running locally

```bash
npm install
cp .env.example .env.local   # optional — defaults point to the FLORÉA Supabase project
npm run dev                   # http://localhost:3000
```

Production build: `npm run build && npm start`

## Supabase setup (one time, in the Supabase dashboard)

The database is already created (project **florea**, Frankfurt). Two settings must be made by hand:

1. **Authentication → URL Configuration**
   - *Site URL*: `https://florea-chi.vercel.app`
   - *Redirect URLs*: add `https://florea-chi.vercel.app/**` and `http://localhost:3000/**`
2. **Google sign-in** (Authentication → Sign In / Providers → Google)
   - In Google Cloud Console → APIs & Services → Credentials, create an **OAuth client ID** (type *Web application*).
   - Authorised redirect URI: `https://eahwrvwedkhckhogtodw.supabase.co/auth/v1/callback`
   - Paste the Client ID and Client Secret into Supabase and enable the provider.

Until Google is enabled, the "Continue with Google" button shows a friendly message and email sign-in keeps working.

> Supabase's built-in email service has a low hourly limit. Before launch, add your own SMTP (Authentication → Emails → SMTP settings).

### Changing prices or products
1. Edit `src/lib/catalog/products.ts`.
2. Run `npm run catalog:sql` and execute the printed SQL in the Supabase SQL editor (keeps checkout prices in sync).
3. Regenerate images if you added products or colours (see `scripts/render_catalog.py`).

## Deploying (Vercel)

1. Push to GitHub — Vercel deploys automatically.
2. Environment variables (Vercel → Settings → Environment Variables) — see `.env.example`:

| Variable | Needed for |
|---|---|
| `PAYMENT_CONFIRM_SECRET`, `CRON_SECRET` | Payment confirmation and the daily reminder job. Use the values you were given — their hashes are already in the database. To rotate one, generate a new random value and update its hash: `update private.app_secrets set hash = encode(extensions.digest('NEW_VALUE','sha256'),'hex') where name = 'payment_confirm';` (or `'cron'`) |
| `IYZICO_API_KEY`, `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL` | Online payment (sandbox keys from sandbox-merchant.iyzipay.com) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Order and reminder emails (verify your domain in Resend) |
| `OPENAI_API_KEY` | Optional AI bouquet photo |

3. **Make yourself admin** (Supabase → SQL editor), after signing up on the site:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
   Then open `/admin` (or *My account → Open admin panel*).
4. The daily reminder job is defined in `vercel.json` (06:00 UTC = 09:00 Istanbul). Vercel sends `CRON_SECRET` automatically.
5. Custom domain: Settings → Domains, then add the domain to Supabase's Site URL / Redirect URLs as well.

**Testing payments (sandbox):** iyzico test card `5528 7900 0000 0008`, any future expiry date, CVC `123`. Check iyzico’s docs for more test cards.

> Vercel's free Hobby plan is for non-commercial use. Move to Pro (or another host) once real sales begin.

---

## Roadmap

- AR "See it in your space" with real GLB models
- Automatic stock restore on cancellation and refunds from the admin panel
- Carrier API integration for automatic tracking updates
- Real product photography alongside the 3D renders
