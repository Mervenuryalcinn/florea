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
| **Checkout** | Address, occasion card, note; order saved in the database with **server-side price calculation** |
| **Wishlist** | Works for guests (on device) and syncs to the account after sign-in |
| **Pages** | Collections + 9 collection pages, Our Story, Artisans, Sustainability, Subscription (request form), FAQ, Contact (form), Privacy (KVKK), Terms |
| **SEO** | Metadata, Open Graph, sitemap with all products, robots.txt, structured data |

### Honest limits
- **Online payment is not connected yet.** Orders are saved as *Awaiting payment*; no card data is ever collected. An iyzico / PayTR integration is the next step.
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
  middleware.ts           session refresh + protected routes (/account, /checkout)
supabase/migrations/      database schema, product prices, place_order function
scripts/                  catalogue image rendering and price SQL generation
```

### Security model
- Every table uses **Row Level Security**: customers can only read their own profile, orders and wishlist.
- Orders can only be created through the `place_order` database function. It reads prices from `public.products` — the browser sends *what* to buy, never *what it costs*.
- The publishable Supabase key is safe to expose; there is no service-role key in the app.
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
2. Optional env vars in Vercel → Settings → Environment Variables: `NEXT_PUBLIC_SITE_URL`, `OPENAI_API_KEY`.
3. Custom domain: Settings → Domains, then add the domain to Supabase's Site URL / Redirect URLs as well.

> Vercel's free Hobby plan is for non-commercial use. Move to Pro (or another host) once real sales begin.

---

## Roadmap

- iyzico / PayTR payment with webhook verification
- Admin dashboard (orders, products, stock)
- AR "See it in your space" with real GLB models
- Loyalty points and coupons
- Turkish language version
