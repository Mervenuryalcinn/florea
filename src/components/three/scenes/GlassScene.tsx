"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Flower, LILY } from "../Flower";
import { glassMaterial, goldMaterial } from "@/lib/three/materials";
import { dotTexture, glowTexture } from "@/lib/three/textures";
import { easeInOutCubic, lerp, range, sceneProgress, story } from "@/lib/three/story";

const TINTS = ["#ffffff", "#f3c27c", "#86d3c6", "#eaa5b8"].map((c) => new THREE.Color(c));

/**
 * Chapter 3 — Glass. A transmissive lily turns slowly while bands of light
 * travel behind it, so you can watch the glass bend and colour the light.
 */
export function GlassScene({ index }: { index: number }) {
  const glass = useMemo(() => glassMaterial("#ffffff", story.compact), []);
  const stemGlass = useMemo(() => glassMaterial("#cfe7df", story.compact), []);
  const gold = useMemo(() => goldMaterial(0.2), []);
  const barMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#d9d2bf", toneMapped: false }), []);
  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: dotTexture(),
        color: "#ffffff",
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const flower = useRef<THREE.Group>(null);
  const bars = useRef<THREE.Group>(null);
  const spot = useRef<THREE.PointLight>(null);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const p = sceneProgress(index);
    const t = story.reducedMotion ? 0 : clock.elapsedTime;
    const pos = range(p, 0.15, 0.95) * (TINTS.length - 1);
    const i = Math.min(TINTS.length - 2, Math.floor(pos));
    tmp.copy(TINTS[i]).lerp(TINTS[i + 1], easeInOutCubic(pos - i));
    glass.attenuationColor.copy(tmp);
    glowMat.color.copy(tmp);

    if (flower.current) flower.current.rotation.z = Math.sin(t * 0.25) * 0.05;
    if (bars.current) bars.current.position.x = lerp(1.1, -1.1, p) + Math.sin(t * 0.2) * 0.15;
    if (spot.current) {
      spot.current.position.x = lerp(-3, 3, p);
      spot.current.intensity = lerp(18, 40, range(p, 0.2, 0.6));
    }
  });

  return (
    <group>
      {/* luminous backdrop and light bands, both refracted by the glass */}
      <mesh position={[0, 0.4, -4.5]} scale={[16, 12, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={glowTexture()} toneMapped={false} fog={false} />
      </mesh>
      <group ref={bars} position={[0, 0.3, -3.6]}>
        {[-1.3, -0.7, -0.15, 0.45, 1.0, 1.7].map((x, k) => (
          <mesh key={k} position={[x, 0, 0]} material={barMat}>
            <planeGeometry args={[k % 3 === 0 ? 0.08 : 0.035, 6]} />
          </mesh>
        ))}
      </group>

      <pointLight ref={spot} position={[-3, 2.5, 2.5]} intensity={20} distance={12} decay={1.6} color="#fff6e8" />

      <group ref={flower} position={[0, -0.25, 0]}>
        <Flower
          profile={LILY}
          materials={[glass]}
          getOpen={() => 0.35 + 0.65 * range(sceneProgress(index), 0, 0.5)}
          getSpin={() => sceneProgress(index) * Math.PI * 1.4 + (story.reducedMotion ? 0 : performance.now() * 0.0001)}
          rotation={[0.55, 0, 0]}
          scale={1.6}
          seed={41}
        >
          {/* pistil and stamens in gold */}
          {[0, 1, 2, 3, 4].map((k) => (
            <group key={k} rotation-y={(k / 5) * Math.PI * 2}>
              <mesh material={gold} position={[0.03, 0.25, 0]} rotation-z={-0.18}>
                <cylinderGeometry args={[0.004, 0.006, 0.5, 6]} />
              </mesh>
              <mesh material={gold} position={[0.075, 0.5, 0]}>
                <sphereGeometry args={[0.018, 12, 10]} />
              </mesh>
            </group>
          ))}
        </Flower>
        <mesh material={stemGlass} position={[0, -1.0, -0.55]} rotation-x={0.55}>
          <cylinderGeometry args={[0.035, 0.05, 2.2, 16]} />
        </mesh>
      </group>

      {/* glass plinth and coloured light pool */}
      <mesh material={stemGlass} position={[0, -1.95, -0.2]}>
        <cylinderGeometry args={[0.7, 0.75, 0.12, 48]} />
      </mesh>
      <mesh material={glowMat} position={[0, -2.0, -0.2]} rotation-x={-Math.PI / 2} scale={4.5}>
        <planeGeometry />
      </mesh>
    </group>
  );
}
