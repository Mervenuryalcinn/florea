import * as THREE from "three";
import type { FlowerSpec, MaterialId } from "@/lib/catalog/types";
import { chocolateMaterial, fabricMaterial, goldMaterial, knitMaterial, leafMaterial } from "./materials";
import { fuzzTexture } from "./textures";

/**
 * Materials are cached by key so that a bouquet of 30 stems shares a handful
 * of GPU materials instead of creating hundreds.
 */
const cache = new Map<string, THREE.Material>();
function cached<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key) as T | undefined;
  if (!m) {
    m = make();
    cache.set(key, m);
  }
  return m;
}

export function lighten(hex: string, amount: number) {
  return `#${new THREE.Color(hex).lerp(new THREE.Color("#ffffff"), amount).getHexString()}`;
}

export function brickMaterial(color: string) {
  return cached(`brick:${color}`, () =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.18, envMapIntensity: 0.9 }),
  );
}

export function chenilleMaterial(color: string) {
  return cached(`chenille:${color}`, () => {
    const bump = fuzzTexture().clone();
    bump.needsUpdate = true;
    bump.repeat.set(24, 1);
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 1,
      sheen: 1,
      sheenRoughness: 0.85,
      sheenColor: new THREE.Color(lighten(color, 0.55)),
      bumpMap: bump,
      bumpScale: 3,
    });
  });
}

export function paperMaterial(color: string) {
  return cached(`paper:${color}`, () => {
    const bump = fuzzTexture().clone();
    bump.needsUpdate = true;
    bump.repeat.set(3, 3);
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.88,
      sheen: 0.4,
      sheenColor: new THREE.Color("#ffffff"),
      bumpMap: bump,
      bumpScale: 0.35,
      side: THREE.DoubleSide,
    });
  });
}

export function velvetMaterial(color: string) {
  return cached(`velvet:${color}`, () =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(lighten(color, 0.4)) }),
  );
}

/**
 * Catalogue glass: tinted, glossy and see-through without the transmission
 * pass — reads as glass on any page background and stays cheap in bouquets.
 */
export function catalogGlass(tint: string) {
  return cached(`cglass:${tint}`, () => {
    const isClear = new THREE.Color(tint).getHSL({ h: 0, s: 0, l: 0 }).s < 0.08;
    return new THREE.MeshPhysicalMaterial({
      color: isClear ? "#dfeeee" : tint,
      transparent: true,
      opacity: isClear ? 0.42 : 0.62,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      iridescence: 0.4,
      iridescenceIOR: 1.3,
      envMapIntensity: 2.4,
      specularIntensity: 1,
      side: THREE.DoubleSide,
    });
  });
}

export function gold() {
  return cached("gold", () => goldMaterial(0.25));
}

/** Petal materials, indexed by petal ring (0 = innermost). */
export function petalMaterial(spec: FlowerSpec, ring: number, rings: number): THREE.Material {
  const { material, color } = spec;
  const accent = spec.accent ?? color;
  switch (material) {
    case "fabric":
      return cached(`fabric:${color}`, () => fabricMaterial(color, { sheen: lighten(color, 0.6) }));
    case "knitted": {
      const c = ring === 0 && rings > 1 ? lighten(color, 0.18) : color;
      return cached(`knit:${c}`, () => knitMaterial(c, 2.5));
    }
    case "glass":
      return catalogGlass(color);
    case "chocolate": {
      const c = ring < Math.floor(rings / 2) ? accent : color;
      return cached(`choc:${c}`, () => chocolateMaterial(c));
    }
    case "brick":
      return brickMaterial(color);
    case "chenille":
      return chenilleMaterial(color);
  }
}

export function heartMaterial(spec: FlowerSpec): THREE.Material {
  const accent = spec.accent;
  switch (spec.material) {
    case "knitted":
      return cached(`knit:${accent ?? "#e7b437"}`, () => knitMaterial(accent ?? "#e7b437", 1.5));
    case "chenille":
      return chenilleMaterial(accent ?? "#f2c230");
    case "brick":
      return brickMaterial(accent ?? "#f5c535");
    case "glass":
      return accent ? cached(`fabric:${accent}`, () => fabricMaterial(accent)) : gold();
    case "chocolate":
      return gold();
    default:
      return accent ? cached(`fabric:${accent}`, () => fabricMaterial(accent)) : gold();
  }
}

/** Stem and leaf materials per craft. */
export function stemMaterial(material: MaterialId): THREE.Material {
  switch (material) {
    case "fabric":
      return cached("stem:fabric", () => leafMaterial("#3a5446"));
    case "knitted":
      return cached("stem:knit", () => knitMaterial("#7f9a7a", 1));
    case "glass":
      return catalogGlass("#9fd3b0");
    case "chocolate":
      return cached("stem:choc", () => chocolateMaterial("#3b2017"));
    case "brick":
      return brickMaterial("#3f8f4a");
    case "chenille":
      return chenilleMaterial("#6fbf5a");
  }
}

export function leafFor(material: MaterialId): THREE.Material {
  switch (material) {
    case "fabric":
      return cached("leaf:fabric", () => leafMaterial("#4a6655"));
    case "knitted":
      return cached("leaf:knit", () => knitMaterial("#8ea888", 2));
    default:
      return stemMaterial(material);
  }
}
