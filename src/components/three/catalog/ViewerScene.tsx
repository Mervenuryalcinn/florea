"use client";

import Studio, { bouquetDistance } from "./Studio";
import { Bouquet, FlowerStem, type WrapStyle } from "./Arrangement";
import type { FlowerSpec } from "@/lib/catalog/types";

export type ViewerContent = { mode: "stem"; spec: FlowerSpec } | { mode: "bouquet"; specs: FlowerSpec[]; wrap: WrapStyle };

export default function ViewerScene({
  content,
  background,
  onCreated,
}: {
  content: ViewerContent;
  background?: string;
  onCreated?: (gl: import("three").WebGLRenderer) => void;
}) {
  if (content.mode === "stem") {
    return (
      <Studio distance={5.4} target={[0, -0.75, 0]} background={background} onCreated={onCreated}>
        <group rotation={[0.42, 0.3, -0.06]} position={[0, -0.05, 0]}>
          <FlowerStem spec={content.spec} length={2.3} seed={3} />
        </group>
      </Studio>
    );
  }
  return (
    <Studio distance={bouquetDistance(content.specs.length)} target={[0, -0.15, 0]} background={background} onCreated={onCreated}>
      <group rotation-x={0.12}>
        <Bouquet specs={content.specs} wrap={content.wrap} />
      </group>
    </Studio>
  );
}
