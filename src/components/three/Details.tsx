"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createLeafGeometry, createPetalGeometry, createStemGeometry } from "@/lib/three/geometry";
import { dotTexture, softShadowTexture } from "@/lib/three/textures";
import { seeded, story } from "@/lib/three/story";

/** Cluster of small spheres forming the heart of a flower. */
export function FlowerHeart({
  material,
  count = 18,
  radius = 0.07,
  dot = 0.018,
  seed = 3,
}: {
  material: THREE.Material;
  count?: number;
  radius?: number;
  dot?: number;
  seed?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  useLayoutEffect(() => {
    {
      const mesh = ref.current;
      if (!mesh) return;
      const rand = seeded(seed);
      const m = new THREE.Matrix4();
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996;
        const r = Math.sqrt(i / count) * radius;
        const s = dot * (0.7 + rand() * 0.6);
        m.compose(
          new THREE.Vector3(Math.cos(a) * r, 0.05 + (radius - r) * 0.6, Math.sin(a) * r),
          new THREE.Quaternion(),
          new THREE.Vector3(s, s, s),
        );
        mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }, [count, radius, dot, seed]);
  return <instancedMesh ref={ref} args={[geometry, material, count]} />;
}

/** A stem with optional leaves. Points run from the flower base downwards. */
export function Stem({
  points,
  material,
  leafMaterial,
  leaves = [],
  radius = 0.022,
}: {
  points: [number, number, number][];
  material: THREE.Material;
  leafMaterial?: THREE.Material;
  leaves?: { t: number; rot: [number, number, number]; size?: number }[];
  radius?: number;
}) {
  const geometry = useMemo(() => createStemGeometry(points, radius), [points, radius]);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [points]);
  const leafGeo = useMemo(() => createLeafGeometry(0.62), []);
  return (
    <group>
      <mesh geometry={geometry} material={material} />
      {leafMaterial &&
        leaves.map((leaf, i) => (
          <mesh
            key={i}
            geometry={leafGeo}
            material={leafMaterial}
            position={curve.getPointAt(leaf.t)}
            rotation={leaf.rot}
            scale={leaf.size ?? 1}
          />
        ))}
    </group>
  );
}

/** Soft contact shadow — a blurred decal instead of a real-time shadow map. */
export function SoftShadow({
  position = [0, 0, 0],
  scale = 3,
  opacity = 0.35,
  color = "#000000",
}: {
  position?: [number, number, number];
  scale?: number | [number, number];
  opacity?: number;
  color?: string;
}) {
  const s = Array.isArray(scale) ? scale : [scale, scale];
  return (
    <mesh position={position} rotation-x={-Math.PI / 2} scale={[s[0], s[1], 1]} renderOrder={-1}>
      <planeGeometry />
      <meshBasicMaterial map={softShadowTexture()} transparent opacity={opacity} depthWrite={false} color={color} />
    </mesh>
  );
}

/** Petals drifting slowly through the air. Instanced: one draw call. */
export function FloatingPetals({
  count = 36,
  color = "#e8c4c2",
  area = [8, 6, 5],
  seed = 7,
}: {
  count?: number;
  color?: string;
  area?: [number, number, number];
  seed?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(
    () => createPetalGeometry({ width: 0.11, length: 0.2, cup: 0.5, curl: 0.4, tip: 1.6, segU: 6, segV: 6 }),
    [],
  );
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.6,
        sheen: 1,
        sheenColor: new THREE.Color("#ffffff"),
        side: THREE.DoubleSide,
      }),
    [color],
  );
  const data = useMemo(() => {
    const rand = seeded(seed);
    return Array.from({ length: count }, () => ({
      x: (rand() - 0.5) * area[0],
      y: (rand() - 0.5) * area[1],
      z: (rand() - 0.5) * area[2],
      speed: 0.08 + rand() * 0.14,
      sway: 0.3 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
      spin: 0.3 + rand() * 0.8,
      scale: 0.6 + rand() * 0.9,
    }));
  }, [count, area, seed]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = story.reducedMotion ? 0 : clock.elapsedTime;
    const h = area[1];
    for (let i = 0; i < data.length; i++) {
      const d = data[i];
      let y = d.y - t * d.speed;
      y = ((((y + h / 2) % h) + h) % h) - h / 2;
      v.set(d.x + Math.sin(t * d.sway + d.phase) * 0.35, y, d.z + Math.cos(t * d.sway * 0.7 + d.phase) * 0.25);
      e.set(t * d.spin + d.phase, t * d.spin * 0.6, Math.sin(t + d.phase) * 0.8);
      q.setFromEuler(e);
      sc.setScalar(d.scale);
      m.compose(v, q, sc);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
}

/** Fine champagne-gold dust catching the light. */
export function Dust({
  count = 160,
  color = "#c4a77d",
  area = [9, 6, 6],
  size = 0.035,
  opacity = 0.75,
  seed = 11,
}: {
  count?: number;
  color?: string;
  area?: [number, number, number];
  size?: number;
  opacity?: number;
  seed?: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const rand = seeded(seed);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rand() - 0.5) * area[0];
      arr[i * 3 + 1] = (rand() - 0.5) * area[1];
      arr[i * 3 + 2] = (rand() - 0.5) * area[2];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, [count, area, seed]);

  useFrame(({ clock }) => {
    if (!ref.current || story.reducedMotion) return;
    ref.current.rotation.y = clock.elapsedTime * 0.02;
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.25) * 0.15;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        map={dotTexture()}
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </points>
  );
}
