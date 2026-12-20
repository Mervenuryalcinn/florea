export type Collection = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accent: string;
  surface: string;
  ink: "light" | "dark";
};

export const COLLECTIONS: Collection[] = [
  {
    slug: "mothers-day",
    name: "Mother’s Day",
    tagline: "For the one who taught you to bloom.",
    description:
      "Soft peonies, knitted blooms and garden roses in tender pinks and creams — flowers that stay on her table long after the day itself.",
    accent: "#D9A6A7",
    surface: "#F5E6E2",
    ink: "dark",
  },
  {
    slug: "valentines-day",
    name: "Valentine’s Day",
    tagline: "A love letter that never wilts.",
    description: "Deep reds, burgundy velvet and dark chocolate roses for a declaration made to last.",
    accent: "#743C50",
    surface: "#3A1E28",
    ink: "light",
  },
  {
    slug: "birthday",
    name: "Birthday",
    tagline: "Another year, in full colour.",
    description: "Joyful tulips, daisies and brick-built blooms — bright, playful and made to be kept.",
    accent: "#E8B9A0",
    surface: "#FBEDE3",
    ink: "dark",
  },
  {
    slug: "just-because",
    name: "Just Because",
    tagline: "No occasion needed.",
    description: "Small gestures for ordinary days: a single stem, a fuzzy chenille posy, a hand-knitted daisy.",
    accent: "#E2C9A6",
    surface: "#F6EEE2",
    ink: "dark",
  },
  {
    slug: "anniversary",
    name: "Anniversary",
    tagline: "Years, gathered into a bouquet.",
    description: "Glass lilies and silk roses — keepsakes that grow more meaningful with every year you share.",
    accent: "#C4A77D",
    surface: "#EFE6D8",
    ink: "dark",
  },
  {
    slug: "wedding",
    name: "Wedding",
    tagline: "Your bouquet, forever.",
    description:
      "Ivory, champagne and crystal for bouquets, buttonholes and table pieces that become heirlooms the morning after.",
    accent: "#EFE6DA",
    surface: "#FAF6F0",
    ink: "dark",
  },
  {
    slug: "forever-flowers",
    name: "Forever Flowers",
    tagline: "Beauty that lasts beyond seasons.",
    description: "Our most enduring pieces in fabric, glass and brick — chosen for homes that want flowers all year.",
    accent: "#263E35",
    surface: "#20352D",
    ink: "light",
  },
  {
    slug: "chocolate-moments",
    name: "Chocolate Moments",
    tagline: "A bloom to be savoured.",
    description: "Tempered chocolate roses and tulips with edible gold. Made to be enjoyed — each box carries its best-before date.",
    accent: "#3B2017",
    surface: "#2A1712",
    ink: "light",
  },
  {
    slug: "winter-elegance",
    name: "Winter Elegance",
    tagline: "Velvet, frost and candlelight.",
    description: "Midnight velvet, frosted glass and cloud-soft yarn for the quiet, glowing months.",
    accent: "#B9C4C9",
    surface: "#E6EBEC",
    ink: "dark",
  },
];

export const COLLECTION_BY_SLUG = Object.fromEntries(COLLECTIONS.map((c) => [c.slug, c])) as Record<string, Collection>;
