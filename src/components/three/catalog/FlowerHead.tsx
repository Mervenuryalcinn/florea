"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { DAISY, KNIT_BLOOM, LILY, PEONY, ROSE, TULIP, type PetalLayer } from "../Flower";
import { createPetalGeometry } from "@/lib/three/geometry";
import { brickMaterial, gold, heartMaterial, petalMaterial } from "@/lib/three/catalogMaterials";
import { seeded } from "@/lib/three/story";
import type { FlowerSpec } from "@/lib/catalog/types";

/* ───────────── shared geometry caches ───────────── */
const petalGeoCache = new Map<string, THREE.BufferGeometry>();
function petalGeometry(layer: PetalLayer) {
  const key = JSON.stringify(layer);
  let g = petalGeoCache.get(key);
  if (!g) {
    g = createPetalGeometry(layer);
    petalGeoCache.set(key, g);
  }
  return g;
}
const shared = {
  sphere: new THREE.SphereGeometry(1, 20, 14),
  dome: new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  stud: new THREE.CylinderGeometry(0.042, 0.042, 0.035, 16),
  cylinder: new THREE.CylinderGeometry(1, 1, 1, 28),
  box: new THREE.BoxGeometry(1, 1, 1),
  stamen: new THREE.CylinderGeometry(0.004, 0.006, 0.5, 6),
};

const PROFILES: Record<string, PetalLayer[]> = {
  rose: ROSE,
  peony: PEONY,
  tulip: TULIP,
  lily: LILY,
  daisy: DAISY,
  "knit-bloom": KNIT_BLOOM,
};

/**
 * One flower head, base at the origin, opening along +Y.
 * Every material and form in the catalogue is drawn here.
 */
export function FlowerHead({ spec, seed = 1, open = 1 }: { spec: FlowerSpec; seed?: number; open?: number }) {
  if (spec.form.startsWith("brick-")) return <BrickHead spec={spec} />;
  if (spec.form.startsWith("chenille-")) return <ChenilleHead spec={spec} seed={seed} />;
  const profile = PROFILES[spec.form] ?? ROSE;
  return (
    <group>
      <PetalHead profile={profile} spec={spec} seed={seed} open={open} />
      <Heart spec={spec} />
    </group>
  );
}

function PetalHead({ profile, spec, seed, open }: { profile: PetalLayer[]; spec: FlowerSpec; seed: number; open: number }) {
  const petals = useMemo(() => {
    const rand = seeded(seed * 7919);
    const out: { layer: number; angle: number; tilt: number }[] = [];
    profile.forEach((l, li) => {
      const step = (Math.PI * 2) / l.count;
      for (let k = 0; k < l.count; k++) {
        out.push({
          layer: li,
          angle: step * (k + (l.offset ?? (li % 2 ? 0.5 : 0))) + (rand() - 0.5) * step * 0.18,
          tilt: l.closed + (l.open - l.closed) * open + (rand() - 0.5) * 0.06,
        });
      }
    });
    return out;
  }, [profile, seed, open]);

  return (
    <group>
      {petals.map((p, i) => {
        const l = profile[p.layer];
        return (
          <group key={i} rotation-y={p.angle}>
            <group position={[0, l.y ?? 0, l.radius]} rotation-x={p.tilt}>
              <mesh
                geometry={petalGeometry(l)}
                material={petalMaterial(spec, p.layer, profile.length)}
                rotation-y={Math.PI}
              />
            </group>
          </group>
        );
      })}
    </group>
  );
}

function Heart({ spec }: { spec: FlowerSpec }) {
  if (spec.form === "daisy") {
    return <mesh geometry={shared.dome} material={heartMaterial(spec)} scale={[0.14, 0.08, 0.14]} position={[0, 0.02, 0]} />;
  }
  if (spec.form === "lily") {
    const m = gold();
    return (
      <group>
        {[0, 1, 2, 3, 4].map((k) => (
          <group key={k} rotation-y={(k / 5) * Math.PI * 2}>
            <mesh geometry={shared.stamen} material={m} position={[0.03, 0.25, 0]} rotation-z={-0.18} />
            <mesh geometry={shared.sphere} material={m} position={[0.075, 0.5, 0]} scale={0.018} />
          </group>
        ))}
      </group>
    );
  }
  if (spec.form === "tulip" || spec.form === "knit-bloom") return null;
  return <mesh geometry={shared.sphere} material={heartMaterial(spec)} position={[0, 0.06, 0]} scale={0.05} />;
}

/* ───────────── Brick flowers ───────────── */

function Stud({ position, material }: { position: [number, number, number]; material: THREE.Material }) {
  return <mesh geometry={shared.stud} material={material} position={position} />;
}

function BrickHead({ spec }: { spec: FlowerSpec }) {
  const main = brickMaterial(spec.color);
  const accent = brickMaterial(spec.accent ?? spec.color);

  if (spec.form === "brick-daisy") {
    const petals = 9;
    return (
      <group>
        <mesh geometry={shared.cylinder} material={accent} scale={[0.17, 0.09, 0.17]} position={[0, 0.06, 0]} />
        <Stud position={[0, 0.125, 0]} material={accent} />
        <mesh geometry={shared.cylinder} material={main} scale={[0.12, 0.06, 0.12]} position={[0, 0.0, 0]} />
        {Array.from({ length: petals }, (_, k) => (
          <group key={k} rotation-y={(k / petals) * Math.PI * 2}>
            <group rotation-x={-0.2} position={[0, 0.03, 0]}>
              {/* rounded 1×2 plate: box + round end */}
              <mesh geometry={shared.box} material={main} scale={[0.15, 0.06, 0.3]} position={[0, 0, 0.3]} />
              <mesh geometry={shared.cylinder} material={main} scale={[0.075, 0.06, 0.075]} position={[0, 0, 0.45]} />
              <Stud position={[0, 0.047, 0.45]} material={main} />
              <Stud position={[0, 0.047, 0.27]} material={main} />
            </group>
          </group>
        ))}
      </group>
    );
  }

  if (spec.form === "brick-tulip") {
    return (
      <group>
        <mesh geometry={shared.cylinder} material={main} scale={[0.17, 0.1, 0.17]} position={[0, 0.05, 0]} />
        {[0, 1, 2, 3].map((k) => (
          <group key={k} rotation-y={(k / 4) * Math.PI * 2 + Math.PI / 4}>
            <group position={[0, 0.08, 0.13]} rotation-x={0.2}>
              <mesh geometry={shared.box} material={main} scale={[0.25, 0.36, 0.07]} position={[0, 0.18, 0]} />
              {/* sloped top */}
              <mesh geometry={shared.box} material={main} scale={[0.25, 0.12, 0.07]} position={[0, 0.39, -0.03]} rotation-x={-0.55} />
              <Stud position={[-0.06, 0.12, 0.05]} material={main} />
              <Stud position={[0.06, 0.12, 0.05]} material={main} />
            </group>
          </group>
        ))}
        <mesh geometry={shared.cylinder} material={accent} scale={[0.07, 0.3, 0.07]} position={[0, 0.25, 0]} />
        <Stud position={[0, 0.41, 0]} material={accent} />
      </group>
    );
  }

  // brick-rose: three tiers of plates, each rotated 45° against the last
  return (
    <group>
      <mesh geometry={shared.cylinder} material={main} scale={[0.12, 0.3, 0.12]} position={[0, 0.2, 0]} />
      <Stud position={[0, 0.367, 0]} material={main} />
      {[0, 1, 2].map((tier) => (
        <group key={tier} rotation-y={(tier * Math.PI) / 4}>
          {[0, 1, 2, 3].map((k) => (
            <group key={k} rotation-y={(k / 4) * Math.PI * 2}>
              <group position={[0, 0.04 - tier * 0.03, 0.12 + tier * 0.1]} rotation-x={0.25 + tier * 0.33}>
                <mesh
                  geometry={shared.box}
                  material={main}
                  scale={[0.24 + tier * 0.1, 0.28 + tier * 0.06, 0.06]}
                  position={[0, 0.14 + tier * 0.03, 0]}
                />
                <Stud position={[-0.06, 0.16, 0.045]} material={main} />
                <Stud position={[0.06, 0.16, 0.045]} material={main} />
              </group>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ───────────── Chenille flowers ───────────── */

function loopGeometry(width: number, length: number, cup: number, radius: number) {
  const pts: THREE.Vector3[] = [];
  const n = 28;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const y = (length * (1 - Math.cos(t))) / 2;
    const x = width * Math.sin(t) * (0.35 + 0.65 * Math.sin(t / 2));
    const z = cup * (x / width) ** 2 * width - 0.15 * (y / length) ** 2 * length;
    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 72, radius, 7, true);
}

const loopCache = new Map<string, THREE.TubeGeometry>();
function loop(width: number, length: number, cup: number, radius = 0.03) {
  const key = `${width}|${length}|${cup}|${radius}`;
  let g = loopCache.get(key);
  if (!g) {
    g = loopGeometry(width, length, cup, radius);
    loopCache.set(key, g);
  }
  return g;
}

let spiralGeo: THREE.TubeGeometry | null = null;
function spiral() {
  if (spiralGeo) return spiralGeo;
  const pts: THREE.Vector3[] = [];
  const turns = 3.4;
  const n = 140;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const a = f * turns * Math.PI * 2;
    const r = 0.04 + f * 0.36 + Math.sin(a * 2.5) * 0.02 * f;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0.34 - f * f * 0.24 + Math.sin(a * 3) * 0.015, Math.sin(a) * r));
  }
  spiralGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, 0.042, 8, false);
  return spiralGeo;
}

function ChenilleHead({ spec, seed }: { spec: FlowerSpec; seed: number }) {
  const main = petalMaterial(spec, 0, 1);
  const heart = heartMaterial(spec);
  const rand = useMemo(() => seeded(seed * 31), [seed]);

  if (spec.form === "chenille-rose") {
    return (
      <group>
        <mesh geometry={spiral()} material={main} />
        <mesh geometry={spiral()} material={main} rotation-y={Math.PI} scale={0.72} position={[0, 0.05, 0]} />
      </group>
    );
  }

  if (spec.form === "chenille-daisy") {
    const n = 8;
    return (
      <group>
        <mesh geometry={shared.sphere} material={heart} scale={[0.14, 0.11, 0.14]} position={[0, 0.06, 0]} />
        {Array.from({ length: n }, (_, k) => (
          <group key={k} rotation-y={(k / n) * Math.PI * 2 + (rand() - 0.5) * 0.1}>
            <group position={[0, 0.02, 0.1]} rotation-x={1.35}>
              <mesh geometry={loop(0.11, 0.5, 0.1)} material={main} rotation-y={Math.PI} />
            </group>
          </group>
        ))}
      </group>
    );
  }

  // chenille-tulip
  return (
    <group>
      {[0, 1, 2].map((k) => (
        <group key={k} rotation-y={(k / 3) * Math.PI * 2}>
          <group position={[0, 0, 0.04]} rotation-x={0.22}>
            <mesh geometry={loop(0.2, 0.62, 0.35)} material={main} rotation-y={Math.PI} />
          </group>
        </group>
      ))}
      {[0, 1, 2].map((k) => (
        <group key={`i${k}`} rotation-y={(k / 3) * Math.PI * 2 + Math.PI / 3}>
          <group position={[0, 0, 0.02]} rotation-x={0.1}>
            <mesh geometry={loop(0.15, 0.54, 0.3)} material={main} rotation-y={Math.PI} />
          </group>
        </group>
      ))}
    </group>
  );
}
