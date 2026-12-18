"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Flower, KNIT_BLOOM, LILY, PEONY } from "../Flower";
import { CHOCO_ROSE } from "./ChocolateScene";
import { Dust, FloatingPetals, FlowerHeart, SoftShadow } from "../Details";
import { chocolateMaterial, fabricMaterial, glassMaterial, goldMaterial, knitMaterial } from "@/lib/three/materials";
import { story } from "@/lib/three/story";

/**
 * Finale — the four crafts side by side, each on its own plinth,
 * gently turning: "Not just flowers. Memories made to last."
 */
export function ExperienceScene() {
  const m = useMemo(
    () => ({
      fabric: [fabricMaterial("#d9a6a7", { sheen: "#fff0ee" })],
      knit: [knitMaterial("#f1e6d6", 2.5), knitMaterial("#dca9a5", 2.5), knitMaterial("#a6b39f", 3)],
      glass: [glassMaterial("#f3c27c", story.compact)],
      choc: [chocolateMaterial("#3b2017"), chocolateMaterial("#7b4a31")],
      gold: goldMaterial(0.25),
      plinth: new THREE.MeshPhysicalMaterial({ color: "#efe7dc", roughness: 0.5, clearcoat: 0.3 }),
    }),
    [],
  );

  const pieces = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const t = story.reducedMotion ? 0 : clock.elapsedTime;
    pieces.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = Math.sin(t * 0.6 + i * 1.3) * 0.05;
    });
  });

  const full = () => 1;
  const spin = (i: number) => () => (story.reducedMotion ? 0 : performance.now() * 0.00012) + i * 0.8;
  // Phones get a 2 × 2 arrangement so all four pieces stay in frame.
  const grid = story.compact
    ? [
        [-0.95, 0.75, 0],
        [0.95, 0.75, 0],
        [-0.95, -1.55, 0.3],
        [0.95, -1.55, 0.3],
      ]
    : [
        [-2.55, -0.4, -0.2],
        [-0.85, -0.4, 0.25],
        [0.85, -0.4, 0.25],
        [2.55, -0.4, -0.2],
      ];
  const items = [
    {
      x: -2.55,
      z: -0.2,
      node: (
        <Flower
          profile={PEONY}
          materials={m.fabric}
          getOpen={full}
          rotation={[0.7, 0, 0]}
          scale={1.05}
          seed={61}
          getSpin={spin(0)}
        >
          <FlowerHeart material={m.gold} />
        </Flower>
      ),
    },
    {
      x: -0.85,
      z: 0.25,
      node: (
        <Flower
          profile={KNIT_BLOOM}
          materials={m.knit}
          getOpen={full}
          rotation={[0.7, 0, 0]}
          scale={1.05}
          seed={62}
          getSpin={spin(1)}
        />
      ),
    },
    {
      x: 0.85,
      z: 0.25,
      node: (
        <Flower
          profile={LILY}
          materials={m.glass}
          getOpen={full}
          rotation={[0.45, 0, 0]}
          scale={1.0}
          seed={63}
          getSpin={spin(2)}
        />
      ),
    },
    {
      x: 2.55,
      z: -0.2,
      node: (
        <Flower
          profile={CHOCO_ROSE}
          materials={m.choc}
          getOpen={full}
          rotation={[0.7, 0, 0]}
          scale={1.05}
          seed={64}
          getSpin={spin(3)}
        >
          <FlowerHeart material={m.gold} radius={0.04} count={9} dot={0.014} />
        </Flower>
      ),
    },
  ];

  return (
    <group>
      {items.map((it, i) => (
        <group key={i} position={grid[i] as [number, number, number]}>
          <group ref={(el) => void (pieces.current[i] = el)}>{it.node}</group>
          <mesh material={m.plinth} position={[0, -0.75, 0]}>
            <cylinderGeometry args={[0.6, 0.62, 0.45, 48]} />
          </mesh>
          <mesh material={m.gold} position={[0, -0.52, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.6, 0.008, 8, 80]} />
          </mesh>
          <SoftShadow position={[0, -0.97, 0]} scale={2} opacity={0.2} />
        </group>
      ))}
      <FloatingPetals count={story.compact ? 14 : 28} color="#e3b8b4" area={[10, 6, 5]} seed={99} />
      <Dust count={story.compact ? 60 : 140} area={[10, 5, 5]} />
    </group>
  );
}
