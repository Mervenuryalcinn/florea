export type MaterialId = "fabric" | "knitted" | "glass" | "chocolate" | "brick" | "chenille";

export type FormId =
  | "rose"
  | "peony"
  | "tulip"
  | "lily"
  | "daisy"
  | "knit-bloom"
  | "brick-rose"
  | "brick-daisy"
  | "brick-tulip"
  | "chenille-tulip"
  | "chenille-daisy"
  | "chenille-rose";

/** Broad colour families used by the shop's colour filter. */
export type ColorFamily =
  | "white"
  | "pink"
  | "red"
  | "burgundy"
  | "peach"
  | "yellow"
  | "lilac"
  | "blue"
  | "green"
  | "amber"
  | "clear"
  | "brown";

export type ColorOption = {
  key: string;
  name: string;
  /** Main colour used to render the flower. */
  hex: string;
  /** Optional secondary colour (flower centre, chocolate inner petals…). */
  accent?: string;
  family: ColorFamily;
};

/** Everything the 3D renderer needs to draw one flower. */
export type FlowerSpec = {
  material: MaterialId;
  form: FormId;
  color: string;
  accent?: string;
};

export type StemProduct = {
  kind: "stem";
  slug: string;
  name: string;
  material: MaterialId;
  form: FormId;
  /** Price of one stem, in kuruş. */
  priceMinor: number;
  colors: ColorOption[];
  collections: string[];
  tagline: string;
  description: string;
  heightCm: number;
  headCm: number;
  productionDays: number;
  popularity: number;
  addedAt: string;
  artisan: string;
};

export type ArrangementProduct = {
  kind: "arrangement";
  slug: string;
  name: string;
  /** Fixed price of the whole arrangement, in kuruş. */
  priceMinor: number;
  stems: { product: string; color: string; count: number }[];
  wrapping: string;
  ribbon: string;
  collections: string[];
  tagline: string;
  description: string;
  heightCm: number;
  productionDays: number;
  popularity: number;
  addedAt: string;
};

export type Product = StemProduct | ArrangementProduct;
