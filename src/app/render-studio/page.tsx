import { notFound } from "next/navigation";
import RenderStudio from "./RenderStudio";

/** Internal tool used by scripts/render-catalog.mjs to produce product images. Disabled in production. */
export default function Page() {
  if (process.env.NEXT_PUBLIC_RENDER_STUDIO !== "1") notFound();
  return <RenderStudio />;
}
