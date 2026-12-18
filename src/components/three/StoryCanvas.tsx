"use client";

import { Suspense, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { STATIONS } from "@/lib/three/stations";
import { SECTION_COUNT, TRAVEL_START, easeInOutCubic, lerp, story } from "@/lib/three/story";
import { HeroScene } from "./scenes/HeroScene";
import { FabricScene } from "./scenes/FabricScene";
import { KnitScene } from "./scenes/KnitScene";
import { GlassScene } from "./scenes/GlassScene";
import { ChocolateScene } from "./scenes/ChocolateScene";
import { ExperienceScene } from "./scenes/ExperienceScene";

/**
 * One WebGL canvas for the whole story. Each chapter is its own scene placed
 * along the X axis; the camera travels from one to the next as you scroll.
 * Only the scenes near the camera are rendered.
 */
export default function StoryCanvas({ running }: { running: boolean }) {
  const [dpr, setDpr] = useState<[number, number]>(story.compact ? [1, 1.4] : [1, 1.75]);

  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={dpr}
      camera={{ fov: 32, near: 0.1, far: 80, position: [0, 0.15, 8.8] }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // Transmission (glass) renders an extra pass; keep it cheaper on phones.
        (gl as THREE.WebGLRenderer & { transmissionResolutionScale?: number }).transmissionResolutionScale =
          story.compact ? 0.5 : 0.85;
      }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr([1, 1])} />
      <color attach="background" args={[STATIONS[0].background]} />
      <fog attach="fog" args={[STATIONS[0].background, 12, 28]} />

      <hemisphereLight args={["#fff8f0", "#d9cfc4", 0.55]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff4e6" />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#e9d8ff" />

      {/* Studio lighting baked into an environment map — no HDR download. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[0, 5, 2]} scale={[8, 4, 1]} rotation-x={Math.PI / 2} />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-5, 1, 1]}
          scale={[2, 6, 1]}
          rotation-y={Math.PI / 2}
          color="#fff1e2"
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          position={[5, 0.5, -1]}
          scale={[2, 6, 1]}
          rotation-y={-Math.PI / 2}
          color="#ffe9e4"
        />
        <Lightformer form="ring" intensity={1.6} position={[0, 1, -6]} scale={3} color="#f6e6cc" />
      </Environment>

      <CameraRig />

      <Suspense fallback={null}>
        <Station index={0}>
          <HeroScene />
        </Station>
        <Station index={1}>
          <FabricScene index={1} />
        </Station>
        <Station index={2}>
          <KnitScene index={2} />
        </Station>
        <Station index={3}>
          <GlassScene index={3} />
        </Station>
        <Station index={4}>
          <ChocolateScene index={4} />
        </Station>
        <Station index={5}>
          <ExperienceScene />
        </Station>
      </Suspense>
    </Canvas>
  );
}

/** Places a scene at its station and hides it when the camera is elsewhere. */
function Station({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const t = story.t;
    ref.current.visible = t > index - (1 - TRAVEL_START) - 0.02 && t < index + 1.02;
  });
  return (
    <group ref={ref} position={[STATIONS[index].x, 0, 0]}>
      {children}
    </group>
  );
}

const camPos = new THREE.Vector3();
const lookAt = new THREE.Vector3();
const currentLook = new THREE.Vector3(0, 0, 0);
const bgA = new THREE.Color();
const bgB = new THREE.Color();

function stationPose(i: number, k: number, aspect: number) {
  const s = STATIONS[i];
  const wide = aspect > 1.05;
  // Portrait screens have a narrow horizontal field of view: step back so objects fit.
  const dist = lerp(s.far, s.near, k) * (wide ? 1 : Math.max(1, 0.62 / aspect) * (s.mobileZoom ?? 1));
  // Shift the camera sideways so the object sits beside the copy, not under it.
  const shift = wide ? -s.side * dist * 0.17 : 0;
  // On portrait screens the object sits in the upper half, copy below.
  const lift = wide ? 0 : dist * (s.mobileLift ?? -0.14);
  return { x: s.x + shift, y: s.y + lift, dist };
}

function CameraRig() {
  const { camera, scene, size } = useThree();

  useFrame((_, delta) => {
    const aspect = size.width / Math.max(1, size.height);
    const t = Math.min(story.t, SECTION_COUNT - 1e-4);
    const i = Math.floor(t);
    const p = t - i;
    const sceneK = easeInOutCubic(Math.min(1, p / TRAVEL_START));

    let pose = stationPose(i, sceneK, aspect);
    bgA.set(STATIONS[i].background);

    if (p > TRAVEL_START && i < SECTION_COUNT - 1) {
      const k = easeInOutCubic((p - TRAVEL_START) / (1 - TRAVEL_START));
      const next = stationPose(i + 1, 0, aspect);
      pose = { x: lerp(pose.x, next.x, k), y: lerp(pose.y, next.y, k), dist: lerp(pose.dist, next.dist, k) };
      bgA.lerp(bgB.set(STATIONS[i + 1].background), k);
    }

    const px = story.reducedMotion ? 0 : story.pointer.x * 0.25;
    const py = story.reducedMotion ? 0 : story.pointer.y * 0.15;
    camPos.set(pose.x + px, pose.y + 0.25 + py, pose.dist);
    lookAt.set(pose.x, pose.y, 0);

    // Critically damped follow — smooth even with jumpy wheel input.
    const damp = 1 - Math.exp(-delta * 5);
    camera.position.lerp(camPos, damp);
    currentLook.lerp(lookAt, damp);
    camera.lookAt(currentLook);

    (scene.background as THREE.Color).copy(bgA);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(bgA);
      scene.fog.near = pose.dist + 3;
      scene.fog.far = pose.dist + 18;
    }
  });

  return null;
}
