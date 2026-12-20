"use client";

import { useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import Studio, { bouquetDistance } from "@/components/three/catalog/Studio";
import { Bouquet, FlowerStem, type WrapStyle } from "@/components/three/catalog/Arrangement";
import type { FlowerSpec } from "@/lib/catalog/types";

type Job = { id: number; mode: "stem"; spec: FlowerSpec } | { id: number; mode: "bouquet"; specs: FlowerSpec[]; wrap: WrapStyle };

declare global {
  interface Window {
    __show?: (job: Job) => void;
    __frames?: number;
  }
}

function Counter() {
  useFrame(() => {
    window.__frames = (window.__frames ?? 0) + 1;
  });
  return null;
}

export default function RenderStudio() {
  const [job, setJob] = useState<Job | null>(null);
  useEffect(() => {
    window.__show = (j) => {
      window.__frames = 0;
      setJob(j);
    };
  }, []);

  const stem = job?.mode === "stem";
  const distance = job?.mode === "bouquet" ? bouquetDistance(job.specs.length) : 5.4;
  const target: [number, number, number] = stem ? [0, -0.75, 0] : [0, -0.15, 0];

  return (
    <div style={{ width: 800, height: 1000, background: "transparent" }}>
      <Studio key={job?.id ?? 0} distance={distance} target={target} interactive={false}>
        <Counter />
        {job?.mode === "stem" && (
          <group rotation={[0.42, 0.3, -0.06]} position={[0, -0.05, 0]}>
            <FlowerStem spec={job.spec} length={2.3} seed={3} />
          </group>
        )}
        {job?.mode === "bouquet" && (
          <group rotation-x={0.12}>
            <Bouquet specs={job.specs} wrap={job.wrap} />
          </group>
        )}
      </Studio>
    </div>
  );
}
