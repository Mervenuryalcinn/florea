import type { MaterialId } from "./types";

/** ⚠️ Demo profiles — replace with your real makers before launch. */
export const ARTISANS: { slug: string; name: string; craft: MaterialId[]; title: string; bio: string; quote: string }[] = [
  {
    slug: "elif",
    name: "Elif",
    craft: ["fabric"],
    title: "Fabric atelier",
    bio: "Elif shapes silk, satin and velvet with heated tools inherited from millinery. She cuts every petal by hand and builds each rose from the inside out.",
    quote: "Cloth remembers a shape if you are patient with it.",
  },
  {
    slug: "selin",
    name: "Selin",
    craft: ["knitted", "chenille"],
    title: "Yarn & chenille",
    bio: "Selin knits petals stitch by stitch and twists chenille into the house’s most playful blooms. No two of her flowers are ever quite the same.",
    quote: "A knitted flower carries the rhythm of the hands that made it.",
  },
  {
    slug: "deniz",
    name: "Deniz",
    craft: ["glass"],
    title: "Flameworked glass",
    bio: "Deniz draws and curves glass in the flame, then anneals every piece slowly so that it lasts. Her lilies change colour with each hour of daylight.",
    quote: "Glass only listens while it is warm.",
  },
  {
    slug: "can",
    name: "Can",
    craft: ["chocolate"],
    title: "Chocolate",
    bio: "Can tempers chocolate for a clean snap and satin shine, then forms and gilds each petal. Everything he makes is meant to be enjoyed.",
    quote: "The best chocolate flower is the one that gets eaten.",
  },
  {
    slug: "mert",
    name: "Mert",
    craft: ["brick"],
    title: "Brick building",
    bio: "Mert designs our brick flowers piece by piece, testing every build until it is sturdy enough to rebuild again and again.",
    quote: "A good build looks simple — that takes the most work.",
  },
];
