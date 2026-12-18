"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { Flower, PEONY } from "../Flower";
import { FlowerHeart, SoftShadow } from "../Details";
import { fabricMaterial, goldMaterial } from "@/lib/three/materials";
import { easeOutCubic, lerp, range, sceneProgress, story } from "@/lib/three/story";

/** Silk → satin → velvet → linen: the colour story of the fabric chapter. */
const PALETTE = ["#d9a6a7", "#efe4d6", "#743c50", "#9fae9a"].map((c) => new THREE.Color(c));

/**
 * Chapter 1 — Fabric. A peony unfolds as you scroll; the weave of the cloth
 * becomes visible as the camera closes in, and the colour moves through
 * the fabric palette. Swatches fan out behind it.
 */
export function FabricScene({ index }: { index: number }) {
  const petal = useMemo(() => fabricMaterial("#d9a6a7", { sheen: "#fff1ee", repeat: 12 }), []);
  const swatches = useMemo(
    () => PALETTE.map((c) => fabricMaterial(`#${c.getHexString()}`, { repeat: 3, roughness: 0.7 })),
    [],
  );
  const gold = useMemo(() => goldMaterial(0.3), []);
  const flower = useRef<THREE.Group>(null);
  const fan = useRef<(THREE.Group | null)[]>([]);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const p = sceneProgress(index);
    // colour journey across the palette
    const pos = range(p, 0.1, 0.9) * (PALETTE.length - 1);
    const i = Math.min(PALETTE.length - 2, Math.floor(pos));
    tmp.copy(PALETTE[i]).lerp(PALETTE[i + 1], easeOutCubic(pos - i));
    petal.color.copy(tmp);
    // the weave reveals itself as we approach
    petal.bumpScale = lerp(0.15, 1.1, range(p, 0.15, 0.85));

    if (flower.current) {
      const t = story.reducedMotion ? 0 : clock.elapsedTime;
      flower.current.rotation.z = Math.sin(t * 0.3) * 0.04;
    }

    const f = easeOutCubic(range(p, 0.3, 0.75));
    fan.current.forEach((g, k) => {
      if (!g) return;
      g.rotation.z = lerp(0, (k - 1.5) * 0.32, f);
      g.position.y = lerp(-0.6, -0.15, f);
      g.visible = f > 0.01;
      g.scale.setScalar(Math.max(0.001, f));
    });
  });

  return (
    <group>
      <group position={[0.2, -0.1, -1.6]}>
        {PALETTE.map((_, k) => (
          <group key={k} ref={(el) => void (fan.current[k] = el)} position={[0, -0.15, k * 0.04]}>
            <RoundedBox
              args={[0.95, 1.6, 0.03]}
              radius={0.015}
              smoothness={3}
              position={[0, 1.1, 0]}
              material={swatches[k]}
            />
          </group>
        ))}
      </group>

      <group ref={flower} position={[0, -0.2, 0]}>
        <Flower
          profile={PEONY}
          materials={[petal]}
          getOpen={() => range(sceneProgress(index), 0.02, 0.62)}
          getSpin={() => sceneProgress(index) * 1.8}
          rotation={[0.82, 0, 0]}
          scale={1.3}
          seed={21}
        >
          <FlowerHeart material={gold} radius={0.07} count={22} />
        </Flower>
      </group>
      <SoftShadow position={[0, -1.7, 0]} scale={3} opacity={0.18} />
    </group>
  );
}
