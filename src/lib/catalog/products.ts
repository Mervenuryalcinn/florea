import type { ArrangementProduct, ColorOption, FlowerSpec, Product, StemProduct } from "./types";

const c = (key: string, name: string, hex: string, family: ColorOption["family"], accent?: string): ColorOption => ({
  key,
  name,
  hex,
  family,
  accent,
});

/* Shared palettes */
const BLUSH = c("blush", "Blush", "#ecc4c0", "pink");
const IVORY = c("ivory", "Ivory", "#f1e7d6", "white");
const BURGUNDY = c("burgundy", "Burgundy", "#7b3c52", "burgundy");
const RED = c("red", "Rouge", "#b3283a", "red");
const PEACH = c("peach", "Peach", "#f0b99a", "peach");
const BUTTER = c("butter", "Butter", "#f2d98a", "yellow");
const LILAC = c("lilac", "Lilac", "#c7b1dc", "lilac");
const SAGE = c("sage", "Sage", "#a8b8a0", "green");

/* ⚠️ Demo catalogue: names, prices and stock are sample data for development. */
const stems: StemProduct[] = [
  // ───────── Fabric ─────────
  {
    kind: "stem",
    slug: "silk-garden-rose",
    name: "Silk Garden Rose",
    material: "fabric",
    form: "rose",
    priceMinor: 49_000,
    colors: [BLUSH, IVORY, RED, BURGUNDY],
    collections: ["valentines-day", "anniversary", "wedding", "forever-flowers"],
    tagline: "Layered silk petals with a soft satin sheen.",
    description:
      "Thirty-two petals of silk are cut, cupped with heated tools and layered around a wired stem, so the rose holds its shape and colour for years.",
    heightCm: 52,
    headCm: 9,
    productionDays: 3,
    popularity: 98,
    addedAt: "2026-10-02",
    artisan: "elif",
  },
  {
    kind: "stem",
    slug: "velvet-peony",
    name: "Velvet Peony",
    material: "fabric",
    form: "peony",
    priceMinor: 59_000,
    colors: [BURGUNDY, BLUSH, PEACH],
    collections: ["mothers-day", "anniversary", "winter-elegance"],
    tagline: "A generous, ruffled bloom in crushed velvet.",
    description:
      "Broad velvet petals are shaped one by one and gathered into a full, open peony — rich in colour and soft to the touch.",
    heightCm: 50,
    headCm: 12,
    productionDays: 4,
    popularity: 91,
    addedAt: "2026-09-18",
    artisan: "elif",
  },
  {
    kind: "stem",
    slug: "satin-tulip",
    name: "Satin Tulip",
    material: "fabric",
    form: "tulip",
    priceMinor: 39_000,
    colors: [IVORY, BUTTER, LILAC, PEACH],
    collections: ["just-because", "birthday", "mothers-day"],
    tagline: "Clean, cupped petals in liquid satin.",
    description: "Six satin petals folded into a tulip’s simple cup — the most graphic flower in our fabric atelier.",
    heightCm: 46,
    headCm: 6,
    productionDays: 2,
    popularity: 84,
    addedAt: "2026-11-05",
    artisan: "elif",
  },
  {
    kind: "stem",
    slug: "midnight-velvet-rose",
    name: "Midnight Velvet Rose",
    material: "fabric",
    form: "rose",
    priceMinor: 54_000,
    colors: [c("midnight", "Midnight", "#4a1f2c", "burgundy"), c("noir", "Noir plum", "#3a2433", "burgundy")],
    collections: ["winter-elegance", "valentines-day"],
    tagline: "Deep, candlelit velvet for winter evenings.",
    description: "Our darkest rose, made in a dense velvet that drinks the light — dramatic on its own, extraordinary in a bouquet.",
    heightCm: 52,
    headCm: 9,
    productionDays: 3,
    popularity: 77,
    addedAt: "2026-12-01",
    artisan: "elif",
  },

  // ───────── Knitted ─────────
  {
    kind: "stem",
    slug: "merino-bloom",
    name: "Merino Bloom",
    material: "knitted",
    form: "knit-bloom",
    priceMinor: 36_000,
    colors: [BLUSH, IVORY, SAGE],
    collections: ["mothers-day", "birthday", "just-because"],
    tagline: "Plump knitted petals in soft, warm yarn.",
    description: "Every petal is knitted separately, its edge shaped as it grows, then stitched into a round, cushioned bloom.",
    heightCm: 44,
    headCm: 10,
    productionDays: 4,
    popularity: 88,
    addedAt: "2026-09-30",
    artisan: "selin",
  },
  {
    kind: "stem",
    slug: "knitted-tulip",
    name: "Hand-knitted Tulip",
    material: "knitted",
    form: "tulip",
    priceMinor: 29_000,
    colors: [RED, BUTTER, LILAC, IVORY],
    collections: ["birthday", "just-because", "mothers-day"],
    tagline: "A cosy classic, stitch by stitch.",
    description: "Knitted in the round and gently stuffed so the cup keeps its shape on a slim, wrapped stem.",
    heightCm: 42,
    headCm: 6,
    productionDays: 3,
    popularity: 82,
    addedAt: "2026-10-21",
    artisan: "selin",
  },
  {
    kind: "stem",
    slug: "knitted-daisy",
    name: "Knitted Daisy",
    material: "knitted",
    form: "daisy",
    priceMinor: 26_000,
    colors: [c("white", "White & gold", "#f6f1e8", "white", "#e7b437"), c("sun", "Sunny", "#f4d06a", "yellow", "#a2602a")],
    collections: ["just-because", "birthday", "mothers-day"],
    tagline: "A cheerful daisy with a bobbled heart.",
    description: "Slim knitted petals radiate from a bobble-stitch centre — simple, friendly and endlessly charming.",
    heightCm: 40,
    headCm: 8,
    productionDays: 2,
    popularity: 79,
    addedAt: "2026-11-12",
    artisan: "selin",
  },
  {
    kind: "stem",
    slug: "cloud-yarn-rose",
    name: "Cloud Yarn Rose",
    material: "knitted",
    form: "rose",
    priceMinor: 45_000,
    colors: [IVORY, BURGUNDY, BLUSH],
    collections: ["winter-elegance", "anniversary"],
    tagline: "A rose as soft as a winter scarf.",
    description: "Knitted from an airy, brushed yarn and rolled petal over petal into a dense, velvety rose.",
    heightCm: 48,
    headCm: 9,
    productionDays: 4,
    popularity: 74,
    addedAt: "2026-12-08",
    artisan: "selin",
  },

  // ───────── Glass ─────────
  {
    kind: "stem",
    slug: "amber-glass-lily",
    name: "Glass Lily",
    material: "glass",
    form: "lily",
    priceMinor: 145_000,
    colors: [
      c("amber", "Amber", "#f3c27c", "amber"),
      c("clear", "Clear", "#ffffff", "clear"),
      c("rose", "Rose quartz", "#eaa5b8", "pink"),
    ],
    collections: ["forever-flowers", "anniversary", "wedding"],
    tagline: "A lily drawn in the flame, catching every hour of light.",
    description:
      "Each petal is pulled and curved while the glass is still soft, then joined around golden stamens and slowly annealed so it lasts.",
    heightCm: 48,
    headCm: 14,
    productionDays: 7,
    popularity: 93,
    addedAt: "2026-08-14",
    artisan: "deniz",
  },
  {
    kind: "stem",
    slug: "glass-tulip",
    name: "Glass Tulip",
    material: "glass",
    form: "tulip",
    priceMinor: 115_000,
    colors: [c("aqua", "Aqua", "#86d3c6", "blue"), c("clear", "Clear", "#ffffff", "clear"), c("lilac", "Lilac glass", "#c9b5ea", "lilac")],
    collections: ["just-because", "birthday", "forever-flowers"],
    tagline: "A simple cup of coloured light.",
    description: "Hand-shaped glass petals form a tulip that turns sunlight into soft colour on your table.",
    heightCm: 42,
    headCm: 7,
    productionDays: 6,
    popularity: 80,
    addedAt: "2026-10-30",
    artisan: "deniz",
  },
  {
    kind: "stem",
    slug: "crystal-rose",
    name: "Crystal Rose",
    material: "glass",
    form: "rose",
    priceMinor: 165_000,
    colors: [c("clear", "Clear", "#ffffff", "clear"), c("blush", "Blush glass", "#f4c3c8", "pink"), c("amber", "Amber", "#f3c27c", "amber")],
    collections: ["valentines-day", "wedding", "anniversary"],
    tagline: "Our most intricate glass piece.",
    description: "Dozens of thin glass petals are fused into a full rose — a true heirloom that never loses its bloom.",
    heightCm: 46,
    headCm: 9,
    productionDays: 10,
    popularity: 95,
    addedAt: "2026-07-22",
    artisan: "deniz",
  },
  {
    kind: "stem",
    slug: "frost-glass-daisy",
    name: "Frost Glass Daisy",
    material: "glass",
    form: "daisy",
    priceMinor: 95_000,
    colors: [c("frost", "Frost", "#eaf2f6", "clear", "#f3c27c"), c("ice", "Ice blue", "#a9cfe6", "blue", "#f3c27c")],
    collections: ["winter-elegance", "forever-flowers"],
    tagline: "Fine glass petals around a golden heart.",
    description: "A delicate daisy of slender glass petals, like frost on a winter morning.",
    heightCm: 40,
    headCm: 9,
    productionDays: 6,
    popularity: 70,
    addedAt: "2026-12-10",
    artisan: "deniz",
  },

  // ───────── Chocolate ─────────
  {
    kind: "stem",
    slug: "dark-chocolate-rose",
    name: "Dark Chocolate Rose",
    material: "chocolate",
    form: "rose",
    priceMinor: 28_000,
    colors: [
      c("dark", "Dark 70%", "#3b2017", "brown", "#7b4a31"),
      c("milk", "Milk", "#7b4a31", "brown", "#a26a45"),
      c("white", "White", "#efe2c8", "white", "#e6cfa3"),
    ],
    collections: ["chocolate-moments", "valentines-day"],
    tagline: "Tempered petals, finished with edible gold.",
    description: "Each petal is formed from tempered chocolate and assembled by hand into a rose. Best enjoyed fresh — see the best-before date on the box.",
    heightCm: 30,
    headCm: 7,
    productionDays: 2,
    popularity: 90,
    addedAt: "2026-11-20",
    artisan: "can",
  },
  {
    kind: "stem",
    slug: "ruby-chocolate-tulip",
    name: "Ruby Chocolate Tulip",
    material: "chocolate",
    form: "tulip",
    priceMinor: 32_000,
    colors: [c("ruby", "Ruby", "#c46a7a", "pink", "#e39aa7"), c("white", "White", "#efe2c8", "white", "#e6cfa3")],
    collections: ["chocolate-moments", "mothers-day", "birthday"],
    tagline: "Naturally pink ruby chocolate.",
    description: "A tulip moulded from ruby chocolate, with its fresh, berry-like character. Edible — has a best-before date.",
    heightCm: 28,
    headCm: 6,
    productionDays: 2,
    popularity: 76,
    addedAt: "2026-12-05",
    artisan: "can",
  },
  {
    kind: "stem",
    slug: "chocolate-peony",
    name: "Chocolate Peony",
    material: "chocolate",
    form: "peony",
    priceMinor: 36_000,
    colors: [c("milk", "Milk", "#7b4a31", "brown", "#a26a45"), c("dark", "Dark 70%", "#3b2017", "brown", "#7b4a31")],
    collections: ["chocolate-moments", "anniversary"],
    tagline: "Ruffled chocolate petals, gold-dusted.",
    description: "A generous chocolate peony, its ruffled petals dusted with edible gold. Edible — has a best-before date.",
    heightCm: 30,
    headCm: 9,
    productionDays: 2,
    popularity: 72,
    addedAt: "2026-12-12",
    artisan: "can",
  },

  // ───────── Brick ─────────
  {
    kind: "stem",
    slug: "brick-rose",
    name: "Brick Rose",
    material: "brick",
    form: "brick-rose",
    priceMinor: 34_000,
    colors: [
      c("red", "Bright red", "#d1312f", "red"),
      c("pink", "Pink", "#ef8fb2", "pink"),
      c("white", "White", "#f4f2ec", "white"),
      c("yellow", "Yellow", "#f5c535", "yellow"),
    ],
    collections: ["valentines-day", "forever-flowers", "birthday"],
    tagline: "A rose built brick by brick.",
    description: "Tiers of rotated plates form the petals of a classic rose on a sturdy brick stem. Can be taken apart and rebuilt.",
    heightCm: 34,
    headCm: 7,
    productionDays: 2,
    popularity: 92,
    addedAt: "2026-12-14",
    artisan: "mert",
  },
  {
    kind: "stem",
    slug: "brick-daisy",
    name: "Brick Daisy",
    material: "brick",
    form: "brick-daisy",
    priceMinor: 22_000,
    colors: [
      c("white", "White", "#f4f2ec", "white", "#f5c535"),
      c("pink", "Pink", "#ef8fb2", "pink", "#f5c535"),
      c("blue", "Sky blue", "#5aa3dd", "blue", "#f4f2ec"),
    ],
    collections: ["just-because", "birthday"],
    tagline: "Round plates around a sunny stud.",
    description: "Rounded plates fan out around a bright centre — a happy little flower that never needs water.",
    heightCm: 30,
    headCm: 7,
    productionDays: 1,
    popularity: 85,
    addedAt: "2026-12-14",
    artisan: "mert",
  },
  {
    kind: "stem",
    slug: "brick-tulip",
    name: "Brick Tulip",
    material: "brick",
    form: "brick-tulip",
    priceMinor: 26_000,
    colors: [
      c("red", "Bright red", "#d1312f", "red"),
      c("yellow", "Yellow", "#f5c535", "yellow"),
      c("orange", "Orange", "#f0832b", "peach"),
      c("purple", "Purple", "#8a5bc4", "lilac"),
    ],
    collections: ["just-because", "mothers-day", "birthday"],
    tagline: "Four sloped bricks, one perfect cup.",
    description: "Angled bricks interlock into a crisp tulip cup on a long green stem with plate leaves.",
    heightCm: 32,
    headCm: 5,
    productionDays: 1,
    popularity: 83,
    addedAt: "2026-12-15",
    artisan: "mert",
  },
  {
    kind: "stem",
    slug: "brick-sunflower",
    name: "Brick Sunflower",
    material: "brick",
    form: "brick-daisy",
    priceMinor: 38_000,
    colors: [c("sun", "Sunflower", "#f5b81c", "yellow", "#5b3a1e")],
    collections: ["birthday", "forever-flowers"],
    tagline: "A golden face that always looks up.",
    description: "Bright yellow plates around a dark centre — our tallest brick flower and a statement on any shelf.",
    heightCm: 40,
    headCm: 10,
    productionDays: 2,
    popularity: 78,
    addedAt: "2026-12-16",
    artisan: "mert",
  },

  // ───────── Chenille ─────────
  {
    kind: "stem",
    slug: "chenille-tulip",
    name: "Chenille Tulip",
    material: "chenille",
    form: "chenille-tulip",
    priceMinor: 14_000,
    colors: [
      c("pink", "Candy pink", "#f29bbd", "pink"),
      c("yellow", "Lemon", "#f6d64a", "yellow"),
      c("red", "Poppy", "#e2453c", "red"),
      c("lilac", "Lilac", "#b99be0", "lilac"),
    ],
    collections: ["just-because", "birthday", "mothers-day"],
    tagline: "Fuzzy loops in a tulip shape.",
    description: "Soft chenille stems are looped into three petals and twisted onto a fuzzy green stem — light, playful and soft.",
    heightCm: 32,
    headCm: 5,
    productionDays: 1,
    popularity: 81,
    addedAt: "2026-12-15",
    artisan: "selin",
  },
  {
    kind: "stem",
    slug: "chenille-daisy",
    name: "Chenille Daisy",
    material: "chenille",
    form: "chenille-daisy",
    priceMinor: 12_000,
    colors: [
      c("white", "White", "#f7f3ec", "white", "#f2c230"),
      c("sky", "Sky", "#8fc7e8", "blue", "#f7f3ec"),
      c("yellow", "Sunny", "#f6d64a", "yellow", "#a0612b"),
    ],
    collections: ["just-because", "birthday"],
    tagline: "Eight soft loops and a pom-pom heart.",
    description: "Looped chenille petals around a fluffy pom-pom centre — the friendliest flower in the house.",
    heightCm: 30,
    headCm: 7,
    productionDays: 1,
    popularity: 75,
    addedAt: "2026-12-16",
    artisan: "selin",
  },
  {
    kind: "stem",
    slug: "chenille-rose",
    name: "Chenille Rose",
    material: "chenille",
    form: "chenille-rose",
    priceMinor: 18_000,
    colors: [c("red", "Poppy", "#e2453c", "red"), c("blush", "Blush", "#f2b9c6", "pink"), c("cream", "Cream", "#f4ead8", "white")],
    collections: ["valentines-day", "just-because", "mothers-day"],
    tagline: "A spiral of fuzzy petals.",
    description: "Chenille coiled in widening loops into a soft rose — a sweet, budget-friendly way to say a lot.",
    heightCm: 32,
    headCm: 6,
    productionDays: 1,
    popularity: 86,
    addedAt: "2026-12-16",
    artisan: "selin",
  },
];

const arrangements: ArrangementProduct[] = [
  {
    kind: "arrangement",
    slug: "everlasting-garden",
    name: "Everlasting Garden",
    priceMinor: 345_000,
    stems: [
      { product: "silk-garden-rose", color: "blush", count: 3 },
      { product: "velvet-peony", color: "blush", count: 2 },
      { product: "merino-bloom", color: "ivory", count: 2 },
      { product: "satin-tulip", color: "peach", count: 2 },
    ],
    wrapping: "silk",
    ribbon: "champagne",
    collections: ["mothers-day", "anniversary", "forever-flowers"],
    tagline: "Fabric and knit in a soft, romantic mix.",
    description: "Silk roses, velvet peonies, knitted blooms and satin tulips, hand-tied in silk paper with a champagne ribbon.",
    heightCm: 48,
    productionDays: 5,
    popularity: 97,
    addedAt: "2026-11-01",
  },
  {
    kind: "arrangement",
    slug: "golden-hour",
    name: "Golden Hour",
    priceMinor: 590_000,
    stems: [
      { product: "amber-glass-lily", color: "amber", count: 2 },
      { product: "crystal-rose", color: "amber", count: 1 },
      { product: "silk-garden-rose", color: "ivory", count: 4 },
    ],
    wrapping: "silk",
    ribbon: "ivory",
    collections: ["wedding", "anniversary"],
    tagline: "Glass and silk in warm, late-afternoon light.",
    description: "Amber glass lilies and a crystal rose rise from ivory silk roses — a bouquet to keep for a lifetime.",
    heightCm: 52,
    productionDays: 10,
    popularity: 89,
    addedAt: "2026-10-12",
  },
  {
    kind: "arrangement",
    slug: "chocolate-romance",
    name: "Chocolate Romance",
    priceMinor: 290_000,
    stems: [
      { product: "dark-chocolate-rose", color: "dark", count: 4 },
      { product: "dark-chocolate-rose", color: "milk", count: 3 },
      { product: "silk-garden-rose", color: "red", count: 2 },
    ],
    wrapping: "velvet-box",
    ribbon: "burgundy",
    collections: ["valentines-day", "chocolate-moments"],
    tagline: "Edible roses with two silk keepsakes.",
    description:
      "Dark and milk chocolate roses to share, plus two red silk roses to keep. Chocolate is edible and has a best-before date.",
    heightCm: 34,
    productionDays: 2,
    popularity: 87,
    addedAt: "2026-12-02",
  },
  {
    kind: "arrangement",
    slug: "brick-and-bloom",
    name: "Brick & Bloom",
    priceMinor: 245_000,
    stems: [
      { product: "brick-rose", color: "red", count: 3 },
      { product: "brick-daisy", color: "white", count: 3 },
      { product: "brick-tulip", color: "yellow", count: 3 },
    ],
    wrapping: "kraft",
    ribbon: "forest",
    collections: ["birthday", "just-because", "forever-flowers"],
    tagline: "Nine brick-built blooms, ready for any shelf.",
    description: "Roses, daisies and tulips built from interlocking bricks, gathered in kraft paper — a gift that lasts and can be rebuilt.",
    heightCm: 36,
    productionDays: 2,
    popularity: 90,
    addedAt: "2026-12-16",
  },
  {
    kind: "arrangement",
    slug: "fuzzy-meadow",
    name: "Fuzzy Meadow",
    priceMinor: 139_000,
    stems: [
      { product: "chenille-tulip", color: "pink", count: 4 },
      { product: "chenille-daisy", color: "white", count: 4 },
      { product: "chenille-rose", color: "red", count: 3 },
    ],
    wrapping: "kraft",
    ribbon: "blush",
    collections: ["just-because", "birthday", "mothers-day"],
    tagline: "A soft, cheerful posy of chenille flowers.",
    description: "Eleven fuzzy chenille blooms in pinks, whites and reds — light as a feather and made to make someone smile.",
    heightCm: 32,
    productionDays: 1,
    popularity: 83,
    addedAt: "2026-12-17",
  },
  {
    kind: "arrangement",
    slug: "winter-elegance-bouquet",
    name: "Winter Elegance",
    priceMinor: 420_000,
    stems: [
      { product: "midnight-velvet-rose", color: "midnight", count: 3 },
      { product: "frost-glass-daisy", color: "frost", count: 2 },
      { product: "cloud-yarn-rose", color: "ivory", count: 3 },
    ],
    wrapping: "velvet-box",
    ribbon: "ivory",
    collections: ["winter-elegance", "wedding"],
    tagline: "Velvet, frost and cloud-soft yarn.",
    description: "Midnight velvet roses, frosted glass daisies and ivory yarn roses — quiet, glowing and made for winter.",
    heightCm: 50,
    productionDays: 7,
    popularity: 80,
    addedAt: "2026-12-11",
  },
];

export const PRODUCTS: Product[] = [...arrangements, ...stems];
export const STEM_PRODUCTS = stems;
export const ARRANGEMENTS = arrangements;
export const PRODUCT_BY_SLUG = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p])) as Record<string, Product>;

export function getStem(slug: string) {
  const p = PRODUCT_BY_SLUG[slug];
  return p && p.kind === "stem" ? p : undefined;
}

export function colorOf(product: StemProduct, key?: string) {
  return product.colors.find((col) => col.key === key) ?? product.colors[0];
}

export function specFor(product: StemProduct, colorKey?: string): FlowerSpec {
  const col = colorOf(product, colorKey);
  return { material: product.material, form: product.form, color: col.hex, accent: col.accent };
}

/** Flattened list of flower specs for an arrangement — what the 3D bouquet draws. */
export function arrangementSpecs(a: ArrangementProduct): FlowerSpec[] {
  const out: FlowerSpec[] = [];
  for (const s of a.stems) {
    const p = getStem(s.product);
    if (!p) continue;
    for (let i = 0; i < s.count; i++) out.push(specFor(p, s.color));
  }
  return out;
}

export function productMaterials(p: Product) {
  if (p.kind === "stem") return [p.material];
  return [...new Set(p.stems.map((s) => getStem(s.product)?.material).filter(Boolean))] as StemProduct["material"][];
}

export function productColorFamilies(p: Product) {
  if (p.kind === "stem") return [...new Set(p.colors.map((col) => col.family))];
  return [
    ...new Set(
      p.stems.map((s) => {
        const stem = getStem(s.product);
        return stem ? colorOf(stem, s.color).family : undefined;
      }),
    ),
  ].filter(Boolean) as ColorOption["family"][];
}

/** Image paths are produced by `scripts/render-catalog.mjs`. */
export function imageFor(p: Product, colorKey?: string) {
  if (p.kind === "arrangement") return `/catalog/${p.slug}/bouquet.webp`;
  return `/catalog/${p.slug}/${colorOf(p, colorKey).key}.webp`;
}
export function bouquetImageFor(p: Product) {
  return `/catalog/${p.slug}/bouquet.webp`;
}

/** The bouquet image of a stem product mixes its colours. */
export function stemBouquetSpecs(p: StemProduct, size = 9): FlowerSpec[] {
  return Array.from({ length: size }, (_, i) => specFor(p, p.colors[i % p.colors.length].key));
}
