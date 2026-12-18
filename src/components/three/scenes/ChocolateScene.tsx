"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Flower, ROSE, type PetalLayer } from "../Flower";
import { Dust, FlowerHeart, SoftShadow } from "../Details";
import { createLeafGeometry } from "@/lib/three/geometry";
import { chocolateMaterial, goldMaterial } from "@/lib/three/materials";
import { easeOutCubic, lerp, range, sceneProgress, seeded, story } from "@/lib/three/story";

/** Milk-chocolate heart, dark-chocolate outer petals. */
export const CHOCO_ROSE: PetalLayer[] = ROSE.map((l, i) => ({ ...l, material: i < 2 ? 1 : 0, ruffle: 0 }));

/**
 * Chapter 4 — Chocolate. Tempered petals glide in from all sides and lock
 * into a rose; gold leaf and a gilded rim appear as the piece is finished.
 */
export function ChocolateScene({ index }: { index: number }) {
  const dark = useMemo(() => chocolateMaterial("#3b2017", 0.6), []);
  const milk = useMemo(() => chocolateMaterial("#7b4a31", 0.45), []);
  const plinth = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#2a1c17", roughness: 0.62, clearcoat: 0.15, envMapIntensity: 0.5 }),
    [],
  );
  const gold = useMemo(() => goldMaterial(0.2), []);
  const leafGeo = useMemo(() => createLeafGeometry(0.9), []);
  const flakeGeo = useMemo(() => new THREE.PlaneGeometry(0.06, 0.045), []);
  const flakeMat = useMemo(() => {
    const mat = goldMaterial(0.28).clone();
    mat.side = THREE.DoubleSide;
    return mat;
  }, []);

  const flakes = useMemo(() => {
    const rand = seeded(77);
    return Array.from({ length: 46 }, () => ({
      r: 0.6 + rand() * 1.2,
      a: rand() * Math.PI * 2,
      y: -0.2 + rand() * 1.4,
      spin: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
      speed: 0.15 + rand() * 0.25,
      s: 0.6 + rand() * 1.2,
    }));
  }, []);

  const flakeMesh = useRef<THREE.InstancedMesh>(null);
  const rim = useRef<THREE.Mesh>(null);
  const flower = useRef<THREE.Group>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  const e = useMemo(() => new THREE.Euler(), []);

  useFrame(({ clock }) => {
    const p = sceneProgress(index);
    const t = story.reducedMotion ? 0 : clock.elapsedTime;
    const g = easeOutCubic(range(p, 0.5, 0.85));

    if (flower.current) flower.current.rotation.z = Math.sin(t * 0.3) * 0.03;
    if (rim.current) {
      rim.current.scale.setScalar(Math.max(0.001, g));
      rim.current.visible = g > 0.01;
    }
    const mesh = flakeMesh.current;
    if (mesh) {
      mesh.visible = g > 0.01;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const a = f.a + t * f.speed * 0.4;
        v.set(Math.cos(a) * f.r, f.y + Math.sin(t * f.speed + i) * 0.06, Math.sin(a) * f.r * 0.7);
        e.set(f.spin.x + t * f.speed, f.spin.y + t * f.speed * 0.7, f.spin.z);
        q.setFromEuler(e);
        sc.setScalar(f.s * g);
        m.compose(v, q, sc);
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <group ref={flower} position={[0, -0.55, 0]}>
        <Flower
          profile={CHOCO_ROSE}
          materials={[dark, milk]}
          getOpen={() => lerp(0.45, 1, range(sceneProgress(index), 0.3, 0.75))}
          getAssemble={() => range(sceneProgress(index), 0.0, 0.62)}
          assembleMode="scatter"
          getSpin={() => sceneProgress(index) * 1.3}
          rotation={[0.72, 0, 0]}
          scale={1.35}
          seed={51}
        >
          <FlowerHeart material={gold} radius={0.04} count={9} dot={0.014} />
        </Flower>
        <mesh geometry={leafGeo} material={dark} position={[-0.15, -0.35, 0.15]} rotation={[0.9, 0.3, 1.25]} />
        <mesh geometry={leafGeo} material={dark} position={[0.15, -0.38, 0.1]} rotation={[0.9, -0.4, -1.3]} />
      </group>

      {/* plinth with a gilded rim */}
      <mesh material={plinth} position={[0, -1.32, 0]}>
        <cylinderGeometry args={[1.25, 1.3, 0.3, 64]} />
      </mesh>
      <mesh ref={rim} material={gold} position={[0, -1.17, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[1.25, 0.018, 12, 96]} />
      </mesh>

      <instancedMesh ref={flakeMesh} args={[flakeGeo, flakeMat, flakes.length]} frustumCulled={false} />
      <Dust count={story.compact ? 50 : 110} color="#d8b98a" area={[6, 4, 4]} size={0.03} opacity={0.6} seed={5} />
      <SoftShadow position={[0, -1.48, 0]} scale={4} opacity={0.5} />
    </group>
  );
}
