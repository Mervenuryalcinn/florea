"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { FlowerHead } from "./FlowerHead";
import { createLeafGeometry } from "@/lib/three/geometry";
import { brickMaterial, leafFor, paperMaterial, stemMaterial, velvetMaterial } from "@/lib/three/catalogMaterials";
import { seeded } from "@/lib/three/story";
import type { FlowerSpec, MaterialId } from "@/lib/catalog/types";

const leafGeo = createLeafGeometry(0.75);
const plateGeo = new THREE.BoxGeometry(0.16, 0.05, 0.42);
const studGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.035, 14);

/** Brick and chenille heads are drawn smaller than petal flowers; even them out. */
export function headScale(spec: FlowerSpec) {
  if (spec.form.startsWith("brick-")) return 1.25;
  if (spec.form.startsWith("chenille-")) return 1.15;
  if (spec.form === "tulip" || spec.form === "daisy") return 1.08;
  return 1;
}

function stemRadius(material: MaterialId) {
  return material === "brick" ? 0.04 : material === "chenille" ? 0.032 : material === "glass" ? 0.03 : 0.022;
}

/** A tube between two points. */
function useTube(from: THREE.Vector3, to: THREE.Vector3, radius: number, bend = 0) {
  return useMemo(() => {
    const mid = from.clone().lerp(to, 0.5).add(new THREE.Vector3(bend, 0, bend * 0.5));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, mid, to]), 24, radius, 8, false);
  }, [from, to, radius, bend]);
}

/** A single stem: head at the origin, stem running down. */
export function FlowerStem({
  spec,
  length = 2.4,
  seed = 1,
  leaves = true,
}: {
  spec: FlowerSpec;
  length?: number;
  seed?: number;
  leaves?: boolean;
}) {
  const rand = useMemo(() => seeded(seed * 101), [seed]);
  const bend = useMemo(() => (rand() - 0.5) * 0.25, [rand]);
  const from = useMemo(() => new THREE.Vector3(0, 0.02, 0), []);
  const to = useMemo(() => new THREE.Vector3(bend * 0.6, -length, 0), [bend, length]);
  const tube = useTube(from, to, stemRadius(spec.material), bend);
  const stem = stemMaterial(spec.material);
  const leaf = leafFor(spec.material);
  const showLeaves = leaves && spec.material !== "chocolate";

  return (
    <group>
      <FlowerHead spec={spec} seed={seed} />
      <mesh geometry={tube} material={stem} />
      {showLeaves &&
        [0, 1].map((k) => {
          const y = -length * (0.42 + k * 0.2);
          const side = k % 2 ? 1 : -1;
          if (spec.material === "brick") {
            return (
              <group key={k} position={[bend * 0.3, y, 0]} rotation={[0, side * 0.5, side * 0.9]}>
                <mesh geometry={plateGeo} material={brickMaterial("#3f8f4a")} position={[0, 0, 0.22]} />
                <mesh geometry={studGeo} material={brickMaterial("#3f8f4a")} position={[0, 0.04, 0.12]} />
                <mesh geometry={studGeo} material={brickMaterial("#3f8f4a")} position={[0, 0.04, 0.3]} />
              </group>
            );
          }
          return (
            <mesh
              key={k}
              geometry={leafGeo}
              material={leaf}
              position={[bend * 0.3, y, 0]}
              rotation={[0.3, side * 1.2 + 0.4, side * 1.05]}
            />
          );
        })}
    </group>
  );
}

export type WrapStyle = { kind: "kraft" | "silk" | "velvet-box" | "none"; color: string; ribbon: string };

/**
 * A hand-tied bouquet from any mix of flowers. Heads are placed on a dome
 * (phyllotaxis spiral) so they never overlap and every material shows.
 */
export function Bouquet({
  specs,
  wrap = { kind: "kraft", color: "#c9a77c", ribbon: "#c4a77d" },
  seed = 3,
}: {
  specs: FlowerSpec[];
  wrap?: WrapStyle;
  seed?: number;
}) {
  const layout = useMemo(() => {
    const rand = seeded(seed * 13);
    // Interleave materials so the mix looks natural rather than in blocks.
    const items = specs
      .slice(0, 40)
      .map((s, i) => ({ s, k: rand() + (i % 3) * 0.01 }))
      .sort((a, b) => a.k - b.k)
      .map((x) => x.s);
    const n = Math.max(1, items.length);
    const R = 0.42 * Math.sqrt(n) + 0.05;
    const tie = new THREE.Vector3(0, -1.05, 0);
    const up = new THREE.Vector3(0, 1, 0);
    return {
      R,
      tie,
      heads: items.map((spec, i) => {
        const r = R * Math.sqrt((i + 0.5) / n);
        const a = i * 2.39996 + rand() * 0.2;
        const pos = new THREE.Vector3(Math.cos(a) * r, 0.5 - (r / Math.max(R, 0.001)) ** 2 * 0.4 * R + (rand() - 0.5) * 0.08, Math.sin(a) * r);
        const dir = pos.clone().sub(tie).normalize().lerp(up, 0.3).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
        const twist = new THREE.Quaternion().setFromAxisAngle(dir, rand() * Math.PI * 2);
        return { spec, pos, quat: twist.multiply(q), scale: (0.62 + rand() * 0.07) * headScale(spec), seed: i + 1 };
      }),
    };
  }, [specs, seed]);

  const isBox = wrap.kind === "velvet-box";

  return (
    <group position={[0, isBox ? -0.35 : 0.2, 0]}>
      {layout.heads.map((h, i) => (
        <group key={i}>
          <group position={h.pos} quaternion={h.quat} scale={h.scale}>
            <FlowerHead spec={h.spec} seed={h.seed} />
          </group>
          {!isBox && <StemLine from={h.pos} to={layout.tie} material={h.spec.material} />}
        </group>
      ))}
      {isBox ? (
        <HatBox radius={layout.R * 0.92 + 0.2} color={wrap.color} ribbon={wrap.ribbon} />
      ) : (
        wrap.kind !== "none" && <Wrapper radius={layout.R} tie={layout.tie} color={wrap.color} ribbon={wrap.ribbon} />
      )}
    </group>
  );
}

function StemLine({ from, to, material }: { from: THREE.Vector3; to: THREE.Vector3; material: MaterialId }) {
  const geo = useMemo(() => {
    const end = to.clone().add(to.clone().sub(from).multiplyScalar(0.45));
    return new THREE.TubeGeometry(new THREE.LineCurve3(from, end), 6, stemRadius(material) * 0.8, 6, false);
  }, [from, to, material]);
  return <mesh geometry={geo} material={stemMaterial(material)} />;
}

function Wrapper({ radius, tie, color, ribbon }: { radius: number; tie: THREE.Vector3; color: string; ribbon: string }) {
  const paper = paperMaterial(color);
  const band = velvetMaterial(ribbon);
  const top = radius + 0.3;
  const h = 1.3;
  const sheets = useMemo(
    () =>
      [0, 1, 2].map((k) => ({
        geo: new THREE.CylinderGeometry(top * (1 - k * 0.06), 0.2, h, 48, 1, true, k * 2.1, 3.7),
        rot: k * 0.4,
      })),
    [top],
  );
  return (
    <group>
      {sheets.map((s, k) => (
        <mesh key={k} geometry={s.geo} material={paper} position={[0, tie.y + h * 0.35 - k * 0.05, 0]} rotation-y={s.rot} />
      ))}
      <mesh material={band} position={[0, tie.y - 0.1, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.25, 0.05, 12, 40]} />
      </mesh>
      <Bow y={tie.y - 0.1} z={0.27} material={band} />
    </group>
  );
}

function Bow({ y, z, material }: { y: number; z: number; material: THREE.Material }) {
  return (
    <group position={[0, y, z]}>
      <mesh material={material} position={[-0.17, 0.04, 0]} rotation={[0, 0.3, 0.35]} scale={[1.4, 0.8, 0.5]}>
        <torusGeometry args={[0.1, 0.03, 10, 28]} />
      </mesh>
      <mesh material={material} position={[0.17, 0.04, 0]} rotation={[0, -0.3, -0.35]} scale={[1.4, 0.8, 0.5]}>
        <torusGeometry args={[0.1, 0.03, 10, 28]} />
      </mesh>
      <mesh material={material} position={[-0.08, -0.25, 0.02]} rotation-z={0.25}>
        <boxGeometry args={[0.06, 0.42, 0.012]} />
      </mesh>
      <mesh material={material} position={[0.08, -0.25, 0.02]} rotation-z={-0.25}>
        <boxGeometry args={[0.06, 0.42, 0.012]} />
      </mesh>
    </group>
  );
}

function HatBox({ radius, color, ribbon }: { radius: number; color: string; ribbon: string }) {
  const velvet = velvetMaterial(color);
  const band = velvetMaterial(ribbon);
  return (
    <group position={[0, 0.25, 0]}>
      <mesh material={velvet} position={[0, -0.5, 0]}>
        <cylinderGeometry args={[radius, radius, 1, 64]} />
      </mesh>
      <mesh material={band} position={[0, -0.5, 0]}>
        <cylinderGeometry args={[radius + 0.006, radius + 0.006, 0.12, 64, 1, true]} />
      </mesh>
      <Bow y={-0.45} z={radius + 0.02} material={band} />
    </group>
  );
}
