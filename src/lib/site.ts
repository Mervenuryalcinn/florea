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
