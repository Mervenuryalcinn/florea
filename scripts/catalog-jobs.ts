/** Prints the render jobs for every catalogue image as JSON. Used by scripts/render_catalog.py. */
import { PRODUCTS, arrangementSpecs, specFor, stemBouquetSpecs } from "../src/lib/catalog/products";
import { RIBBONS, WRAPPINGS } from "../src/lib/catalog/pricing";

const wrapFor = (key: string, ribbon: string) => {
  const w = WRAPPINGS.find((x) => x.key === key) ?? WRAPPINGS[0];
  const r = RIBBONS.find((x) => x.key === ribbon) ?? RIBBONS[0];
  return { kind: w.key, color: w.color, ribbon: r.color };
};

const jobs: { out: string; job: unknown }[] = [];
let id = 1;
for (const p of PRODUCTS) {
  if (p.kind === "stem") {
    for (const col of p.colors) {
      jobs.push({ out: `${p.slug}/${col.key}.webp`, job: { id: id++, mode: "stem", spec: specFor(p, col.key) } });
    }
    const wrap = p.material === "fabric" || p.material === "glass" ? wrapFor("silk", "champagne") : wrapFor("kraft", "forest");
    jobs.push({ out: `${p.slug}/bouquet.webp`, job: { id: id++, mode: "bouquet", specs: stemBouquetSpecs(p, 9), wrap } });
  } else {
    jobs.push({ out: `${p.slug}/bouquet.webp`, job: { id: id++, mode: "bouquet", specs: arrangementSpecs(p), wrap: wrapFor(p.wrapping, p.ribbon) } });
  }
}
console.log(JSON.stringify(jobs));
