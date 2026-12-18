"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Flower, KNIT_BLOOM } from "../Flower";
import { FlowerHeart, SoftShadow } from "../Details";
import { goldMaterial, knitMaterial, yarnMaterial } from "@/lib/three/materials";
import { easeOutCubic, range, sceneProgress, seeded, story } from "@/lib/three/story";

const BALL: [number, number, number] = [-1.35, -1.15, 0.35];
const HEART = new THREE.Vector3(0, 0.25, 0.1);

/**
 * Chapter 2 — Knitted. Strands of yarn travel from the ball into the heart
 * of the flower, then knitted petals form one by one and the bloom turns gently.
 */
export function KnitScene({ index }: { index: number }) {
  const mats = useMemo(
    () => [knitMaterial("#f1e6d6", 2.5), knitMaterial("#dca9a5", 2.5), knitMaterial("#a6b39f", 3)],
    [],
  );
  const yarn = useMemo(() => yarnMaterial("#dca9a5"), []);
  const yarnCream = useMemo(() => yarnMaterial("#f1e6d6"), []);
  const gold = useMemo(() => goldMaterial(0.3), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b89268", roughness: 0.45 }), []);

  const strands = useMemo(() => {
    const rand = seeded(42);
    return Array.from({ length: 5 }, (_, k) => {
      const start = new THREE.Vector3(...BALL).add(new THREE.Vector3((rand() - 0.5) * 0.4, 0.38, (rand() - 0.5) * 0.4));
      const pts: THREE.Vector3[] = [start];
      const turns = 1.2 + k * 0.15;
      for (let s = 1; s <= 10; s++) {
        const f = s / 10;
        const angle = f * Math.PI * 2 * turns + k * 1.3;
        const radius = (1 - f) * 1.1 + 0.05;
        const base = new THREE.Vector3().lerpVectors(start, HEART, f);
        pts.push(
          base.add(
            new THREE.Vector3(Math.cos(angle) * radius, Math.sin(f * Math.PI) * 0.5, Math.sin(angle) * radius * 0.6),
          ),
        );
      }
      const geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.018, 6, false);
      return { geometry, total: geometry.index!.count, delay: k * 0.05 };
    });
  }, []);

  const wraps = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: 9 }, () => new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI));
  }, []);

  const bloom = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const p = sceneProgress(index);
    strands.forEach(({ geometry, total, delay }) => {
      const f = easeOutCubic(range(p, 0.02 + delay, 0.42 + delay));
      geometry.setDrawRange(0, Math.floor((total * f) / 6) * 6);
    });
    if (bloom.current) {
      const t = story.reducedMotion ? 0 : clock.elapsedTime;
      bloom.current.rotation.z = Math.sin(t * 0.35) * 0.05;
    }
  });

  return (
    <group>
      {/* yarn ball and needles */}
      <group position={BALL}>
        <mesh material={yarn}>
          <sphereGeometry args={[0.42, 32, 24]} />
        </mesh>
        {wraps.map((r, i) => (
          <mesh key={i} rotation={r} material={i % 3 === 0 ? yarnCream : yarn}>
            <torusGeometry args={[0.425, 0.018, 6, 60]} />
          </mesh>
        ))}
        <group rotation={[0.2, 0.4, 0.9]} position={[0.15, 0.1, 0.1]}>
          <mesh material={wood} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 1.9, 10]} />
          </mesh>
          <mesh material={gold} position={[0, 1.16, 0]}>
            <sphereGeometry args={[0.045, 16, 12]} />
          </mesh>
        </group>
        <group rotation={[-0.15, 0.2, 0.55]} position={[0.2, 0.05, 0.2]}>
          <mesh material={wood} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 1.9, 10]} />
          </mesh>
          <mesh material={gold} position={[0, 1.16, 0]}>
            <sphereGeometry args={[0.045, 16, 12]} />
          </mesh>
        </group>
      </group>

      {strands.map(({ geometry }, i) => (
        <mesh key={i} geometry={geometry} material={i % 2 ? yarnCream : yarn} />
      ))}

      <group ref={bloom} position={[0.15, -0.35, 0]}>
        <Flower
          profile={KNIT_BLOOM}
          materials={mats}
          getOpen={() => range(sceneProgress(index), 0.3, 0.9)}
          getAssemble={() => range(sceneProgress(index), 0.22, 0.85)}
          assembleMode="grow"
          getSpin={() => sceneProgress(index) * 1.6 + (story.reducedMotion ? 0 : performance.now() * 0.00005)}
          rotation={[0.8, 0, 0]}
          scale={1.45}
          seed={31}
        >
          <FlowerHeart material={yarnCream} radius={0.08} dot={0.03} count={14} />
        </Flower>
      </group>
      <SoftShadow position={[-0.4, -1.62, 0.1]} scale={[4.2, 2.6]} opacity={0.16} />
    </group>
  );
}
