import * as THREE from "three";
import { knitTexture, wovenTexture, yarnTexture } from "./textures";

/** Satin / silk / velvet petals with a soft fabric sheen and woven micro-texture. */
export function fabricMaterial(color: string, opts: { sheen?: string; roughness?: number; repeat?: number } = {}) {
  const bump = wovenTexture().clone();
  bump.needsUpdate = true;
  bump.repeat.set(opts.repeat ?? 9, opts.repeat ?? 9);
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.62,
    sheen: 1,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(opts.sheen ?? "#fff3ec"),
    bumpMap: bump,
    bumpScale: 0.22,
    side: THREE.DoubleSide,
  });
}

/** Hand-knitted yarn petals: visible stitches and a fuzzy sheen. */
export function knitMaterial(color: string, repeat = 3) {
  const map = knitTexture().clone();
  map.needsUpdate = true;
  map.repeat.set(repeat, repeat * 1.4);
  return new THREE.MeshPhysicalMaterial({
    color,
    map,
    bumpMap: map,
    bumpScale: 2.2,
    roughness: 0.95,
    sheen: 1,
    sheenRoughness: 0.8,
    sheenColor: new THREE.Color("#ffffff"),
    side: THREE.DoubleSide,
  });
}

export function yarnMaterial(color: string) {
  const map = yarnTexture().clone();
  map.needsUpdate = true;
  map.repeat.set(40, 1);
  return new THREE.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: 1.5, roughness: 1 });
}

/** Transmissive art glass. `compact` lowers cost on phones. */
export function glassMaterial(tint: string, compact = false) {
  return new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    transmission: 1,
    thickness: 0.3,
    roughness: compact ? 0.12 : 0.05,
    ior: 1.5,
    attenuationColor: new THREE.Color(tint),
    attenuationDistance: 1.8,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    iridescence: 0.35,
    iridescenceIOR: 1.3,
    specularIntensity: 1,
    envMapIntensity: 1.1,
    side: THREE.DoubleSide,
  });
}

/** Tempered chocolate: deep colour, satin gloss. */
export function chocolateMaterial(color: string, gloss = 0.55) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.38,
    clearcoat: gloss,
    clearcoatRoughness: 0.28,
    sheen: 0.3,
    sheenColor: new THREE.Color("#7a4a33"),
    side: THREE.DoubleSide,
  });
}

export function goldMaterial(roughness = 0.22) {
  return new THREE.MeshStandardMaterial({ color: "#d4b47e", metalness: 1, roughness, envMapIntensity: 1.4 });
}

export function leafMaterial(color = "#3f5a49") {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.55,
    sheen: 0.6,
    sheenColor: new THREE.Color("#a8b9a0"),
    side: THREE.DoubleSide,
  });
}
