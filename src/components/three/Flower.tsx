"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { createPetalGeometry, type PetalShape } from "@/lib/three/geometry";
import { clamp01, easeOutCubic, lerp, seeded, story } from "@/lib/three/story";

export type PetalLayer = PetalShape & {
  count: number;
  /** Distance of the petal bases from the flower axis. */
  radius: number;
  /** Height of the ring above the flower base. */
  y?: number;
  /** Tilt (radians) when closed and when fully open. */
  closed: number;
  open: number;
  /** Rotational offset of the ring, as a fraction of one petal step. */
  offset?: number;
  /** Index into the materials array. */
  material?: number;
};

type Props = Omit<ThreeElements["group"], "children"> & {
  /** Rings of petals, innermost first. */
  profile: PetalLayer[];
  materials: THREE.Material[];
  /** 0 = bud, 1 = full bloom. Read every frame. */
  getOpen: () => number;
  /** 0 = parts apart, 1 = assembled. Read every frame. */
  getAssemble?: () => number;
  assembleMode?: "grow" | "scatter";
  /** Rotation around the flower's own axis (radians). Read every frame. */
  getSpin?: () => number;
  seed?: number;
  children?: ReactNode;
};

type PetalNode = {
  layer: number;
  angle: number;
  scatter: THREE.Vector3;
  spin: THREE.Euler;
  threshold: number;
};

/**
 * A flower built from rings of procedural petals.
 * Outer rings open first, inner rings follow — like a real bloom.
 */
export function Flower({
  profile: layers,
  materials,
  getOpen,
  getAssemble,
  assembleMode = "grow",
  getSpin,
  seed = 1,
  children,
  ...group
}: Props) {
  const geometries = useMemo(() => layers.map((l) => createPetalGeometry(l)), [layers]);

  const petals = useMemo<PetalNode[]>(() => {
    const rand = seeded(seed * 9973);
    const out: PetalNode[] = [];
    const total = layers.reduce((n, l) => n + l.count, 0);
    // Assembly order: inner rings first so the flower builds outward.
    let order = 0;
    for (let li = layers.length - 1; li >= 0; li--) {
      const l = layers[li];
      const step = (Math.PI * 2) / l.count;
      for (let k = 0; k < l.count; k++) {
        const dir = new THREE.Vector3(rand() - 0.5, rand() * 0.8 - 0.1, rand() - 0.5).normalize();
        out.push({
          layer: li,
          angle: step * (k + (l.offset ?? (li % 2 ? 0.5 : 0))) + (rand() - 0.5) * step * 0.12,
          scatter: dir.multiplyScalar(2.2 + rand() * 1.6),
          spin: new THREE.Euler((rand() - 0.5) * 4, (rand() - 0.5) * 4, (rand() - 0.5) * 4),
          threshold: (order++ / Math.max(1, total - 1)) * 0.65,
        });
      }
    }
    return out;
  }, [layers, seed]);

  const pivots = useRef<(THREE.Group | null)[]>([]);
  const tilts = useRef<(THREE.Group | null)[]>([]);
  const spinner = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const open = clamp01(getOpen());
    const assemble = getAssemble ? clamp01(getAssemble()) : 1;
    const t = clock.elapsedTime;
    const n = layers.length;
    if (getSpin && spinner.current) spinner.current.rotation.y = getSpin();

    for (let i = 0; i < petals.length; i++) {
      const node = petals[i];
      const pivot = pivots.current[i];
      const tilt = tilts.current[i];
      if (!pivot || !tilt) continue;
      const l = layers[node.layer];

      // Outer layers (higher index) lead the bloom.
      const lead = (node.layer / Math.max(1, n - 1)) * 0.35;
      const local = easeOutCubic(clamp01((open - (0.35 - lead)) / 0.65 + lead * 0.6));
      const breath = story.reducedMotion ? 0 : Math.sin(t * 0.7 + i * 0.9) * 0.012;
      tilt.rotation.x = lerp(l.closed, l.open, local) + breath;

      const a = easeOutCubic(clamp01((assemble - node.threshold) / 0.35));
      if (assembleMode === "scatter") {
        pivot.position.copy(node.scatter).multiplyScalar(1 - a);
        pivot.rotation.set(node.spin.x * (1 - a), node.angle + node.spin.y * (1 - a), node.spin.z * (1 - a));
        pivot.scale.setScalar(lerp(0.6, 1, a));
      } else {
        pivot.position.set(0, 0, 0);
        pivot.rotation.set(0, node.angle, 0);
        pivot.scale.setScalar(Math.max(0.0001, a));
      }
    }
  });

  return (
    <group {...group}>
      <group ref={spinner}>
        {petals.map((node, i) => {
          const l = layers[node.layer];
          return (
            <group key={i} ref={(el) => void (pivots.current[i] = el)} rotation-y={node.angle}>
              <group
                position={[0, l.y ?? 0, l.radius]}
                ref={(el) => void (tilts.current[i] = el)}
                rotation-x={l.closed}
              >
                <mesh
                  geometry={geometries[node.layer]}
                  material={materials[Math.min(l.material ?? 0, materials.length - 1)]}
                  rotation-y={Math.PI}
                />
              </group>
            </group>
          );
        })}
        {children}
      </group>
    </group>
  );
}

/* ───────────── Ready-made bloom profiles ───────────── */

/** Many-petalled garden rose. */
export const ROSE: PetalLayer[] = [
  {
    count: 3,
    radius: 0.02,
    y: 0.02,
    closed: 0.05,
    open: 0.3,
    width: 0.24,
    length: 0.42,
    cup: 0.9,
    curl: 0.05,
    tip: 1.6,
  },
  {
    count: 5,
    radius: 0.05,
    y: 0.01,
    closed: 0.12,
    open: 0.55,
    width: 0.36,
    length: 0.55,
    cup: 0.75,
    curl: 0.2,
    tip: 1.7,
  },
  {
    count: 7,
    radius: 0.08,
    y: 0,
    closed: 0.2,
    open: 0.9,
    width: 0.44,
    length: 0.66,
    cup: 0.6,
    curl: 0.4,
    tip: 1.8,
    ruffle: 0.04,
  },
  {
    count: 8,
    radius: 0.1,
    y: -0.01,
    closed: 0.3,
    open: 1.2,
    width: 0.52,
    length: 0.74,
    cup: 0.5,
    curl: 0.55,
    tip: 1.9,
    ruffle: 0.06,
  },
];

/** Open peony-like bloom with broad ruffled petals. */
export const PEONY: PetalLayer[] = [
  {
    count: 5,
    radius: 0.03,
    y: 0.03,
    closed: 0.1,
    open: 0.45,
    width: 0.28,
    length: 0.38,
    cup: 0.8,
    curl: 0.2,
    tip: 1.4,
    ruffle: 0.08,
  },
  {
    count: 7,
    radius: 0.06,
    y: 0.015,
    closed: 0.18,
    open: 0.8,
    width: 0.4,
    length: 0.5,
    cup: 0.65,
    curl: 0.3,
    tip: 1.6,
    ruffle: 0.1,
  },
  {
    count: 8,
    radius: 0.09,
    y: 0,
    closed: 0.28,
    open: 1.1,
    width: 0.52,
    length: 0.64,
    cup: 0.5,
    curl: 0.4,
    tip: 1.7,
    ruffle: 0.12,
    offset: 0.25,
  },
  {
    count: 9,
    radius: 0.11,
    y: -0.015,
    closed: 0.36,
    open: 1.38,
    width: 0.56,
    length: 0.7,
    cup: 0.4,
    curl: 0.45,
    tip: 1.7,
    ruffle: 0.14,
  },
];

/** Six-petal sculptural lily — reads beautifully in glass. */
export const LILY: PetalLayer[] = [
  {
    count: 3,
    radius: 0.04,
    y: 0.02,
    closed: 0.12,
    open: 0.75,
    width: 0.3,
    length: 0.82,
    cup: 0.7,
    curl: 0.5,
    tip: 0.95,
  },
  {
    count: 3,
    radius: 0.05,
    y: 0,
    closed: 0.18,
    open: 1.1,
    width: 0.34,
    length: 0.9,
    cup: 0.55,
    curl: 0.65,
    tip: 1.0,
    offset: 0.5,
  },
];

/** Rounded knitted petals — fewer, plumper. */
export const KNIT_BLOOM: PetalLayer[] = [
  { count: 4, radius: 0.04, y: 0.02, closed: 0.15, open: 0.5, width: 0.3, length: 0.42, cup: 0.6, curl: 0.1, tip: 1.3 },
  {
    count: 6,
    radius: 0.08,
    y: 0,
    closed: 0.25,
    open: 1.0,
    width: 0.44,
    length: 0.62,
    cup: 0.45,
    curl: 0.25,
    tip: 1.5,
    material: 1,
  },
  {
    count: 8,
    radius: 0.12,
    y: -0.02,
    closed: 0.35,
    open: 1.35,
    width: 0.5,
    length: 0.7,
    cup: 0.35,
    curl: 0.35,
    tip: 1.5,
    material: 2,
  },
];

/** Upright, cupped tulip. */
export const TULIP: PetalLayer[] = [
  { count: 3, radius: 0.03, y: 0.02, closed: 0.04, open: 0.2, width: 0.3, length: 0.72, cup: 0.95, curl: -0.08, tip: 1.45 },
  { count: 3, radius: 0.05, y: 0, closed: 0.06, open: 0.3, width: 0.34, length: 0.76, cup: 0.9, curl: 0.02, tip: 1.5, offset: 0.5 },
];

/** Daisy: two rings of slim, nearly flat petals around a domed centre. */
export const DAISY: PetalLayer[] = [
  { count: 13, radius: 0.1, y: 0.01, closed: 0.9, open: 1.32, width: 0.085, length: 0.52, cup: 0.3, curl: 0.12, tip: 1.15, offset: 0.5 },
  { count: 14, radius: 0.11, y: 0, closed: 0.95, open: 1.45, width: 0.09, length: 0.56, cup: 0.25, curl: 0.18, tip: 1.15 },
];
