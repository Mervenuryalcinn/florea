# FLORÉA — Flowers Beyond Time

**🌐 Live demo: [florea-chi.vercel.app](https://florea-chi.vercel.app)**

A premium, 3D-driven e-commerce website for handmade fabric, knitted, glass and chocolate flowers.
The project is being built in 8 stages. **This release: Stage 1 — premium design and the 3D animated homepage.**

---

## What's in Stage 1

| Area | Status |
|---|---|
| Brand identity (colour palette, Playfair Display / Cormorant Garamond / Inter, button and link styles) | ✅ Working |
| Header (desktop navigation, full-screen mobile menu, search / account / wishlist / cart icons), footer | ✅ Working |
| Cinematic scroll story — 6 distinct 3D chapters in a single WebGL canvas, with camera transitions | ✅ Working |
| Hero: floating bouquet, blooms opening on load, drifting petals, champagne-gold dust particles | ✅ |
| 01 Fabric: a peony that unfolds as you scroll, weave texture revealed up close, colour journey, fabric swatches | ✅ |
| 02 Knitted: yarn strands travelling from a yarn ball into the flower, knitted petals forming one by one | ✅ |
| 03 Glass: a transparent glass lily that refracts light (transmission), shifting glass tints, moving light bands behind it | ✅ |
| 04 Chocolate: chocolate petals gliding in and assembling into a rose, gold leaf, gilded plinth | ✅ |
| 05 Finale: all four materials side by side — "Not just flowers. Memories made to last." | ✅ |
| Three production-step captions per chapter that change as you scroll | ✅ |
| Responsive layout (camera pulls back on portrait screens, copy moves below, 2×2 finale on phones) | ✅ |
| `prefers-reduced-motion` support, static backdrop when WebGL is unavailable, 3D error boundary | ✅ |
| Performance: 3D code is client-only and lazy-loaded, off-screen scenes are not drawn, rendering stops after the story, lower resolution on phones | ✅ |
| SEO: metadata, Open Graph, `sitemap.xml`, `robots.txt`, Organization JSON-LD | ✅ |
| Newsletter form: server-side Zod validation + KVKK consent; **storage arrives in Stage 3** (currently returns a "demo mode" message) | ⚠️ Partial |
| Prisma database schema for every stage (`prisma/schema.prisma`) | ✅ Written and validated — migrations in Stage 3 |
| Shop, Collections, Customize and other pages | ⏳ An honest "in preparation" page that states which stage it opens in |

### Good to know
- **The 3D flowers are procedural.** They are generated in code with Three.js (petal geometry, fabric/knit textures, glass and chocolate materials). They are not photorealistic models of real products; real `.glb` models will be connected to the product viewer in Stage 5.
- **No photography yet.** The site uses 3D scenes and typography instead of product photos. Real photography will be added in Stage 2 once available.
- The site copy is currently in English. Turkish language support can be added in a later stage.

---

## Tech stack

- **Next.js 15 (App Router)**, React 19, TypeScript (strict)
- **Tailwind CSS 4**, Framer Motion (menu), **GSAP ScrollTrigger** (scroll)
- **Three.js + React Three Fiber + Drei** (3D)
- **Zod** (validation), **Prisma 6 + PostgreSQL** (from Stage 3)
- Fonts are self-hosted via `@fontsource` (no requests to Google Fonts)

## Project structure

```
src/
  app/                    pages, layout, sitemap, robots, API routes
    [slug]/page.tsx       "in preparation" page for later-stage routes
    api/newsletter/       newsletter endpoint (Zod validation)
  components/
    layout/               Header, Footer, Logo, icons, newsletter form
    home/                 ScrollStory (scroll + copy), HomeSections, chapter copy
    three/
      StoryCanvas.tsx     single Canvas, camera rig, lighting, stations
      Flower.tsx          procedural flower (rose, peony, lily, knit profiles)
      Details.tsx         stems, leaves, soft shadows, floating petals, dust
      scenes/             Hero, Fabric, Knit, Glass, Chocolate, Experience
  lib/
    site.ts               site settings, navigation, planned pages
    three/                story state, stations, geometry, textures, materials
prisma/schema.prisma      data model for the whole system
```

### How the 3D story works
1. Each section is 200–320vh tall; GSAP ScrollTrigger measures each section's progress from 0 to 1.
2. That value is written both to a CSS variable (`--p`) for the text animations — without React re-renders — and to a shared object in `lib/three/story.ts` that drives the 3D animations.
3. Scenes are placed 20 units apart along the X axis. During the first 80% of a section its own animation plays; during the last 20% the camera travels to the next scene and the background colour transitions.
4. Only scenes near the camera are visible, and once the story scrolls out of view rendering stops via `frameloop="never"`.

---

## Getting started

Requirement: Node.js 20+

```bash
npm install
cp .env.example .env.local     # fill in values (not required for Stage 1)
npm run dev                    # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

Stage 1 requires no paid API keys and no database.

## Database (enabled in Stage 3)

The schema is ready; in Stage 3 the following will be run:

```bash
# with DATABASE_URL set in .env.local
npx prisma migrate dev --name init   # creates the tables
npx prisma db seed                   # demo data (added in Stage 3)
npx prisma studio                    # browse data in the browser
```

Key schema decisions:
- Prices are stored as integers in kuruş (`priceMinor`) — no floating-point errors.
- No table stores card numbers or CVV; `Payment` keeps only the provider reference.
- `@@unique([orderId, reason])` on `LoyaltyTransaction` — points can never be awarded twice for the same order.
- `Review` requires an `orderId` — only purchasers can review.
- `Subscription.recurringConsentAt` — no recurring payment without explicit consent.
- Chocolate products are separated from keepsake flowers via `isEdible`, `shelfLifeDays` and `storageInfo`.
- Demo data is flagged with an `isDemo` field.

## Deployment (Vercel)

1. Push the project to GitHub.
2. On vercel.com → **Add New → Project** → select the repository (Next.js is detected automatically).
3. Under **Environment Variables**, add the required values from `.env.example` (for Stage 1 only `NEXT_PUBLIC_SITE_URL`).
4. Click **Deploy**.
5. Custom domain: Project → Settings → **Domains** → add your domain and enter the DNS records Vercel shows you (A / CNAME) at your domain registrar. Then update `NEXT_PUBLIC_SITE_URL` and redeploy.

Every `git push` to the main branch triggers a new deployment automatically.

> Note: Vercel's free Hobby plan is for non-commercial use. Once real sales begin (Stage 4), move to the Pro plan or another host.

---

## Roadmap

| Stage | Scope |
|---|---|
| **1** | ✅ Premium design and 3D animated homepage |
| 2 | Product catalog, product details, collections, story / artisan / sustainability pages |
| 3 | PostgreSQL connection, migrations + seed, registration / login / password reset, admin dashboard (RBAC) |
| 4 | Cart, guest checkout, orders, coupons, iyzico / PayTR payment adapter + webhook verification |
| 5 | GLB product viewer, AR with `model-viewer` (WebXR / Quick Look / Scene Viewer) |
| 6 | Build-your-own-bouquet studio (3D preview, save, add to cart) |
| 7 | Loyalty points, zodiac-themed surprise gift, subscription management |
| 8 | SEO polish, rate limiting, security headers, KVKK legal pages, production launch |
