import type { MaterialId } from "./types";

export type MaterialInfo = {
  id: MaterialId;
  name: string;
  short: string;
  description: string;
  longevity: string;
  care: string;
  edible: boolean;
  swatch: string;
  ink: "light" | "dark";
};

export const MATERIALS: MaterialInfo[] = [
  {
    id: "fabric",
    name: "Fabric Flowers",
    short: "Fabric",
    description: "Silk, satin and velvet, cut and shaped by hand petal by petal.",
    longevity: "Keepsake — lasts for years",
    care: "Dust gently with a soft brush or a cool hairdryer. Keep out of direct, strong sunlight to protect the colour.",
    edible: false,
    swatch: "linear-gradient(135deg,#efd3cf,#d9a6a7 55%,#b98088)",
    ink: "dark",
  },
  {
    id: "knitted",
    name: "Knitted Flowers",
    short: "Knitted",
    description: "Soft yarn knitted stitch by stitch into petals you want to touch.",
    longevity: "Keepsake — lasts for years",
    care: "Shake lightly to refresh. Spot clean with cool water and let dry flat; do not machine wash.",
    edible: false,
    swatch: "linear-gradient(135deg,#f5ede2,#e4d3bd 55%,#b9c2ad)",
    ink: "dark",
  },
  {
    id: "glass",
    name: "Glass Flowers",
    short: "Glass",
    description: "Glass drawn and curved in the flame, changing colour with the light.",
    longevity: "Keepsake — handle with care",
    care: "Wipe with a soft, dry microfibre cloth. Place away from edges and keep out of reach of small children.",
    edible: false,
    swatch: "linear-gradient(135deg,#3b5c50,#263e35 55%,#1a2b25)",
    ink: "light",
  },
  {
    id: "chocolate",
    name: "Chocolate Flowers",
    short: "Chocolate",
    description: "Tempered chocolate petals, assembled by hand and finished with edible gold.",
    longevity: "Edible — has a best-before date",
    care: "Store in a cool, dry place away from sunlight and strong smells. See the best-before date on the box. Contains milk; may contain nuts.",
    edible: true,
    swatch: "linear-gradient(135deg,#6a3d2b,#3b2017 55%,#21130e)",
    ink: "light",
  },
  {
    id: "brick",
    name: "Brick Flowers",
    short: "Brick",
    description: "Flowers built from interlocking plastic building bricks — playful, precise, forever in bloom.",
    longevity: "Keepsake — lasts for years",
    care: "Dust with a soft brush. Pieces can be taken apart and rebuilt; keep small parts away from children under 3.",
    edible: false,
    swatch: "linear-gradient(135deg,#f4c95d,#e0543f 55%,#2f6db5)",
    ink: "light",
  },
  {
    id: "chenille",
    name: "Chenille Flowers",
    short: "Chenille",
    description: "Fuzzy chenille stems twisted and looped into soft, cheerful blooms.",
    longevity: "Keepsake — lasts for years",
    care: "Reshape petals gently with your fingers. Keep dry and away from heat.",
    edible: false,
    swatch: "linear-gradient(135deg,#f7c6d9,#c9a7e8 55%,#8fc7e8)",
    ink: "dark",
  },
];

export const MATERIAL_BY_ID = Object.fromEntries(MATERIALS.map((m) => [m.id, m])) as Record<MaterialId, MaterialInfo>;
