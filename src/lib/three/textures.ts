import * as THREE from "three";

/**
 * Procedural textures drawn on a canvas at runtime — no image downloads needed.
 * They are cached so every scene shares the same GPU textures.
 */
const cache = new Map<string, THREE.Texture>();

function canvasTexture(
  key: string,
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  srgb = false,
) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(key, tex);
  return tex;
}

/** Fine plain-weave fabric used as a bump map (silk, satin, velvet). */
export function wovenTexture() {
  return canvasTexture("woven", 256, (ctx, s) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, s, s);
    const cell = 8;
    for (let y = 0; y < s; y += cell) {
      for (let x = 0; x < s; x += cell) {
        const warp = ((x + y) / cell) % 2 === 0;
        const g = warp ? ctx.createLinearGradient(x, y, x + cell, y) : ctx.createLinearGradient(x, y, x, y + cell);
        g.addColorStop(0, "#5a5a5a");
        g.addColorStop(0.5, "#c8c8c8");
        g.addColorStop(1, "#5a5a5a");
        ctx.fillStyle = g;
        ctx.fillRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
      }
    }
  });
}

/** Stockinette knit: rows of V-shaped stitches. Used as colour and bump map. */
export function knitTexture() {
  return canvasTexture("knit", 256, (ctx, s) => {
    ctx.fillStyle = "#6e6e6e";
    ctx.fillRect(0, 0, s, s);
    const cw = 32;
    const ch = 26;
    for (let y = -ch; y < s + ch; y += ch) {
      for (let x = 0; x < s; x += cw) {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(x + cw / 2 + side * cw * 0.22, y + ch / 2);
          ctx.rotate(side * -0.55);
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, cw * 0.36);
          g.addColorStop(0, "#ffffff");
          g.addColorStop(0.65, "#d4d4d4");
          g.addColorStop(1, "#5c5c5c");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(0, 0, cw * 0.2, ch * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  });
}

/** Twisted yarn strands for tube geometry. */
export function yarnTexture() {
  return canvasTexture("yarn", 128, (ctx, s) => {
    ctx.fillStyle = "#9a9a9a";
    ctx.fillRect(0, 0, s, s);
    ctx.lineWidth = 7;
    for (let i = -s; i < s * 2; i += 14) {
      const g = ctx.createLinearGradient(i, 0, i + 14, 0);
      g.addColorStop(0, "#6a6a6a");
      g.addColorStop(0.5, "#f2f2f2");
      g.addColorStop(1, "#6a6a6a");
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + s * 0.6, s);
      ctx.stroke();
    }
  });
}

/** Soft circular shadow, used instead of real-time shadow maps. */
export function softShadowTexture() {
  return canvasTexture("shadow", 256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.35, "rgba(0,0,0,0.28)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Round soft sprite for dust and pollen particles. */
export function dotTexture() {
  return canvasTexture("dot", 64, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.6)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Warm pool of light used as a backdrop that glass can refract. */
export function glowTexture() {
  return canvasTexture(
    "glow",
    512,
    (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      // Opaque on purpose: glass only refracts opaque objects.
      ctx.fillStyle = "#1c2e27";
      ctx.fillRect(0, 0, s, s);
      g.addColorStop(0, "rgba(246,232,206,1)");
      g.addColorStop(0.3, "rgba(150,178,152,0.75)");
      g.addColorStop(0.7, "rgba(38,62,53,0.2)");
      g.addColorStop(1, "rgba(28,46,39,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    },
    true,
  );
}

/** Fine fibrous noise used for chenille fuzz and paper. */
export function fuzzTexture() {
  return canvasTexture("fuzz", 256, (ctx, s) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, s, s);
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) {
      const x = rand() * s;
      const y = rand() * s;
      const a = rand() * Math.PI;
      const l = 3 + rand() * 7;
      const v = Math.floor(80 + rand() * 175);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
  });
}
