import * as THREE from "three";

export type PetalShape = {
  /** Half-width of the blade. */
  width?: number;
  length?: number;
  /** How strongly the edges curve forward (cupping). */
  cup?: number;
  /** How far the tip rolls backward. Negative rolls inward. */
  curl?: number;
  /** Wavy edge amplitude. */
  ruffle?: number;
  /** Outline control: >1 widest near the tip (rose), ~1 symmetric (leaf), <1 pointed (lily). */
  tip?: number;
  segU?: number;
  segV?: number;
};

/**
 * Procedural petal: a parametric surface with a narrow claw at the base,
 * a cupped blade and a curled tip. Base at the origin, growing along +Y,
 * concave side facing +Z.
 */
export function createPetalGeometry({
  width = 0.5,
  length = 1,
  cup = 0.45,
  curl = 0.25,
  ruffle = 0,
  tip = 1.8,
  segU = 14,
  segV = 18,
}: PetalShape = {}) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let j = 0; j <= segV; j++) {
    const v = j / segV;
    const blade = Math.pow(Math.sin(Math.PI * Math.pow(v, tip)), 0.62);
    const w = width * Math.max(0.035, blade) * (0.18 + 0.82 * Math.min(1, v * 4));

    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * 2 - 1;
      const x = u * w;
      let y = v * length;
      let z = cup * u * u * w;
      // tip rolls back: rotate the upper part of the blade around the X axis
      const roll = curl * Math.pow(v, 2.4);
      const cy = Math.cos(roll);
      const sy = Math.sin(roll);
      const yy = y * cy + z * sy;
      z = z * cy - y * sy;
      y = yy;
      if (ruffle) z += ruffle * Math.sin(u * 7.5 + v * 6) * Math.pow(Math.abs(u), 2) * v * width;
      positions.push(x, y, z);
      uvs.push((u + 1) / 2, v);
    }
  }

  const row = segU + 1;
  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * row + i;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createLeafGeometry(size = 1) {
  return createPetalGeometry({
    width: 0.24 * size,
    length: 1 * size,
    cup: 0.3,
    curl: -0.35,
    tip: 1.05,
    segU: 10,
    segV: 16,
  });
}

export function createStemGeometry(points: [number, number, number][], radius = 0.025) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 48, radius, 8, false);
}
