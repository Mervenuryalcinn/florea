/**
 * Shared, mutable state for the scroll story.
 * GSAP ScrollTrigger writes into it; the R3F render loop reads from it every frame.
 * Nothing here triggers React re-renders, which keeps scrolling at 60fps.
 */

export const SECTION_IDS = ["hero", "fabric", "knitted", "glass", "chocolate", "experience"] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const SECTION_COUNT = SECTION_IDS.length;

/** Fraction of each section's scroll used for the camera move to the next scene. */
export const TRAVEL_START = 0.8;

export const story = {
  /** Global story position, 0 → SECTION_COUNT. Integer part = current section. */
  t: 0,
  /** Per-section progress, 0 → 1. */
  p: new Array<number>(SECTION_COUNT).fill(0),
  /** Time-based intro bloom for the hero, 0 → 1. */
  intro: 0,
  pointer: { x: 0, y: 0 },
  reducedMotion: false,
  compact: false,
};

type Listener = (index: number) => void;
const listeners = new Set<Listener>();
let activeIndex = 0;

export function setSectionProgress(index: number, progress: number) {
  story.p[index] = progress;
  let t = 0;
  for (const v of story.p) t += v;
  story.t = t;
  const next = Math.min(SECTION_COUNT - 1, Math.floor(t + (1 - TRAVEL_START) * 0.5));
  if (next !== activeIndex) {
    activeIndex = next;
    listeners.forEach((l) => l(next));
  }
}

export function subscribeActive(listener: Listener) {
  listeners.add(listener);
  listener(activeIndex);
  return () => {
    listeners.delete(listener);
  };
}

/** Progress of the scene's own animation (excludes the travel tail). */
export function sceneProgress(index: number) {
  return clamp01(story.p[index] / TRAVEL_START);
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** Map v from [a, b] to [0, 1], clamped. */
export const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

/** Deterministic pseudo-random generator so scenes look the same on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
