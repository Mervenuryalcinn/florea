export const siteConfig = {
  name: "FLORÉA",
  slogan: "Flowers Beyond Time.",
  description:
    "FLORÉA creates timeless handmade flowers in fabric, knitted yarn, artistic glass and fine chocolate — crafted to be kept, gifted and remembered.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  instagramUrl: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "https://www.instagram.com/",
  instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE ?? "@florea",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "hello@florea.example",
};

export const mainNav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/customize", label: "Customize" },
  { href: "/our-story", label: "Our Story" },
  { href: "/subscription", label: "Subscription" },
] as const;

/**
 * Pages that are planned in later build stages. They render an honest
 * "in preparation" page instead of a broken link or a 404.
 */
export const plannedPages: Record<string, { title: string; stage: number; summary: string }> = {
  shop: { title: "Shop", stage: 2, summary: "The full catalog with search, filters, quick view and comparison." },
  collections: {
    title: "Collections",
    stage: 2,
    summary: "Curated seasonal and occasion collections, each with its own colour story.",
  },
  customize: {
    title: "Bouquet Studio",
    stage: 6,
    summary: "Compose your own bouquet in 3D — flowers, materials, wrapping, ribbon and a handwritten card.",
  },
  "our-story": { title: "Our Story", stage: 2, summary: "How each flower is made, and the artisans who make them." },
  subscription: {
    title: "Subscription",
    stage: 7,
    summary:
      "Flowers delivered weekly, fortnightly, monthly or seasonally — with explicit consent for recurring payments.",
  },
  sustainability: {
    title: "Sustainability",
    stage: 2,
    summary: "Material transparency, responsible packaging and how to care for long-lasting flowers.",
  },
  artisans: {
    title: "Artisans",
    stage: 2,
    summary: "Meet the makers behind every fabric, knitted, glass and chocolate flower.",
  },
  account: { title: "Account", stage: 3, summary: "Sign in, orders, addresses, rewards and saved bouquet designs." },
  wishlist: { title: "Wishlist", stage: 3, summary: "Save the pieces you love." },
  cart: { title: "Cart", stage: 4, summary: "Your bag, coupons and secure hosted checkout." },
  search: { title: "Search", stage: 2, summary: "Search across every flower, material and collection." },
  contact: { title: "Contact", stage: 2, summary: "Questions, custom commissions and corporate gifting." },
  faq: { title: "FAQ", stage: 2, summary: "Shipping, care, chocolate storage and returns." },
  privacy: { title: "Privacy Policy", stage: 8, summary: "How we handle personal data under KVKK." },
  terms: { title: "Terms & Conditions", stage: 8, summary: "Terms of sale and use." },
};
