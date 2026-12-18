"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Flower, PEONY, ROSE } from "../Flower";
import { Dust, FloatingPetals, FlowerHeart, SoftShadow, Stem } from "../Details";
import { fabricMaterial, goldMaterial, leafMaterial } from "@/lib/three/materials";
import { story } from "@/lib/three/story";

/**
 * Hero — a sculptural arrangement of satin and velvet blooms floating
 * in a warm studio. The bloom opens on load (story.intro).
 */
export function HeroScene() {
  const m = useMemo(
    () => ({
      blush: [fabricMaterial("#ecc9c4", { sheen: "#fff2ec" })],
      burgundy: [fabricMaterial("#7b3c52", { sheen: "#e3a6b4", roughness: 0.72 })],
      champagne: [fabricMaterial("#eadbc0", { sheen: "#fff9ea" })],
      rose: [fabricMaterial("#d9a6a7", { sheen: "#fff0ee" })],
      gold: goldMaterial(0.35),
      stem: leafMaterial("#2f463a"),
      leaf: leafMaterial("#486453"),
      ribbon: goldMaterial(0.3),
    }),
    [],
  );

  const root = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = root.current;
    if (!g) return;
    const t = story.reducedMotion ? 0 : clock.elapsedTime;
    g.position.y = Math.sin(t * 0.55) * 0.06;
    g.rotation.y = Math.sin(t * 0.18) * 0.1 + story.pointer.x * 0.12;
    g.rotation.x = story.pointer.y * 0.04;
  });

  const open = () => story.intro;
  const openSide = () => story.intro * 0.92;
  const openBud = () => story.intro * 0.16;

  return (
    <group>
      <group ref={root}>
        {/* Signature bloom */}
        <Flower
          profile={ROSE}
          materials={m.blush}
          getOpen={open}
          position={[0.1, 0.55, 0]}
          rotation={[0.62, 0, -0.06]}
          scale={1.4}
          seed={1}
        >
          <FlowerHeart material={m.gold} radius={0.05} count={12} />
        </Flower>
        <Flower
          profile={PEONY}
          materials={m.burgundy}
          getOpen={openSide}
          position={[-1.0, 0.02, -0.35]}
          rotation={[0.5, 0.2, 0.42]}
          scale={1.05}
          seed={2}
        >
          <FlowerHeart material={m.gold} radius={0.06} count={16} />
        </Flower>
        <Flower
          profile={ROSE}
          materials={m.champagne}
          getOpen={openSide}
          position={[0.98, -0.2, 0.25]}
          rotation={[0.66, -0.2, -0.45]}
          scale={0.8}
          seed={3}
        />
        <Flower
          profile={ROSE}
          materials={m.rose}
          getOpen={openBud}
          position={[-0.42, 1.25, -0.62]}
          rotation={[0.15, 0, 0.3]}
          scale={0.48}
          seed={4}
        />
        <Flower
          profile={PEONY}
          materials={m.champagne}
          getOpen={openBud}
          position={[0.72, 1.02, -0.55]}
          rotation={[0.1, 0, -0.32]}
          scale={0.38}
          seed={5}
        />

        {/* Stems gathered by a champagne-gold band */}
        <Stem
          material={m.stem}
          leafMaterial={m.leaf}
          points={[
            [0.1, 0.5, -0.05],
            [0.05, -0.4, -0.15],
            [0.0, -1.55, 0],
            [0.04, -2.35, 0.04],
          ]}
          radius={0.03}
          leaves={[
            { t: 0.3, rot: [0.4, 0.5, 1.1], size: 1.2 },
            { t: 0.42, rot: [0.2, -2.4, -1.0], size: 1 },
          ]}
        />
        <Stem
          material={m.stem}
          leafMaterial={m.leaf}
          points={[
            [-0.95, -0.05, -0.4],
            [-0.55, -0.8, -0.25],
            [-0.04, -1.55, -0.02],
            [-0.1, -2.3, 0],
          ]}
          leaves={[{ t: 0.25, rot: [0.3, 2.6, 1.4], size: 1.1 }]}
        />
        <Stem
          material={m.stem}
          leafMaterial={m.leaf}
          points={[
            [0.92, -0.25, 0.2],
            [0.5, -0.95, 0.12],
            [0.05, -1.55, 0.02],
            [0.14, -2.32, 0.05],
          ]}
          leaves={[{ t: 0.3, rot: [0.5, -0.6, -1.2], size: 0.95 }]}
        />
        <Stem
          material={m.stem}
          points={[
            [-0.42, 1.2, -0.62],
            [-0.3, 0.2, -0.4],
            [-0.02, -1.55, -0.03],
            [-0.05, -2.3, -0.02],
          ]}
          radius={0.016}
        />
        <Stem
          material={m.stem}
          points={[
            [0.72, 0.98, -0.55],
            [0.45, 0, -0.35],
            [0.03, -1.55, -0.02],
            [0.08, -2.3, -0.03],
          ]}
          radius={0.015}
        />
        <mesh position={[0, -1.55, 0]} material={m.ribbon} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.1, 0.028, 12, 40]} />
        </mesh>
        <mesh position={[0, -1.66, 0]} material={m.ribbon} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.095, 0.012, 10, 40]} />
        </mesh>
      </group>

      <SoftShadow position={[0, -2.75, 0]} scale={[3.6, 2.4]} opacity={0.22} />
      <FloatingPetals count={story.compact ? 14 : 30} color="#e6bdb9" area={[9, 7, 5]} />
      <Dust count={story.compact ? 70 : 150} />
    </group>
  );
}
