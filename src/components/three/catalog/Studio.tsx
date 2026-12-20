"use client";

import { useEffect, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

/** Shared studio lighting for product renders, viewers and the bouquet preview. */
export function StudioLights() {
  return (
    <>
      <hemisphereLight args={["#fff8f0", "#d9cfc4", 0.6]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff4e6" />
      <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#efe2ff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 2]} scale={[8, 4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.4} position={[-5, 1, 1]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} color="#fff1e2" />
        <Lightformer form="rect" intensity={1.1} position={[5, 0.5, -1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} color="#ffe9e4" />
        <Lightformer form="ring" intensity={1.6} position={[0, 1, -6]} scale={3} color="#f6e6cc" />
      </Environment>
    </>
  );
}

function Frame({ distance, target }: { distance: number; target: [number, number, number] }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(target[0], target[1] + distance * 0.22, distance);
    camera.lookAt(...target);
  }, [camera, distance, target]);
  return null;
}

/**
 * Interactive 3D viewer: drag to rotate, scroll or pinch to zoom.
 * Used on product pages, in the cart and in the bouquet studio.
 */
export default function Studio({
  children,
  distance = 6,
  target = [0, 0, 0],
  autoRotate = true,
  interactive = true,
  background,
  onCreated,
}: {
  children: ReactNode;
  distance?: number;
  target?: [number, number, number];
  autoRotate?: boolean;
  interactive?: boolean;
  background?: string;
  onCreated?: (gl: THREE.WebGLRenderer) => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 30, near: 0.1, far: 100, position: [0, distance * 0.22, distance] }}
      gl={{ antialias: true, alpha: !background, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onCreated?.(gl);
      }}
    >
      {background && <color attach="background" args={[background]} />}
      <StudioLights />
      <Frame distance={distance} target={target} />
      {children}
      {interactive && (
        <OrbitControls
          target={target}
          enablePan={false}
          minDistance={distance * 0.45}
          maxDistance={distance * 1.6}
          autoRotate={autoRotate}
          autoRotateSpeed={0.6}
          enableDamping
          maxPolarAngle={Math.PI * 0.62}
        />
      )}
    </Canvas>
  );
}

/** Distance that frames a bouquet of `count` stems. */
export function bouquetDistance(count: number) {
  return 6.2 + Math.sqrt(Math.max(1, count)) * 0.85;
}
