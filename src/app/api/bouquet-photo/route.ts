import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/supabase/server";
import { MATERIAL_BY_ID } from "@/lib/catalog/materials";

const DAILY_LIMIT = 3;

const MATERIALS = ["fabric", "knitted", "glass", "chocolate", "brick", "chenille"] as const;
const FORMS = [
  "rose", "peony", "tulip", "lily", "daisy", "knit-bloom",
  "brick-rose", "brick-daisy", "brick-tulip", "chenille-tulip", "chenille-daisy", "chenille-rose",
] as const;

const body = z.object({
  flowers: z
    .array(z.object({ material: z.enum(MATERIALS), form: z.enum(FORMS), color: z.string().regex(/^#[0-9a-fA-F]{6}$/) }))
    .min(1)
    .max(40),
  wrapping: z.enum(["Natural kraft", "Silk paper", "Velvet hat box", "no wrapping"]),
});

const MATERIAL_WORDS: Record<(typeof MATERIALS)[number], string> = {
  fabric: "handmade silk and velvet fabric flowers",
  knitted: "hand-knitted yarn flowers with visible stitches",
  glass: "artisan blown-glass flowers, translucent",
  chocolate: "glossy tempered chocolate flowers with edible gold leaf",
  brick: "flowers built from glossy plastic toy building bricks with studs (no logos)",
  chenille: "fuzzy chenille pipe-cleaner flowers",
};

async function usage() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, used: 0 };
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await supabase.from("ai_preview_usage").select("id", { count: "exact", head: true }).gte("created_at", since);
  return { supabase, user, used: count ?? 0 };
}

export async function GET() {
  if (!process.env.OPENAI_API_KEY) return NextResponse.json({ configured: false });
  const { user, used } = await usage();
  return NextResponse.json({ configured: true, remaining: user ? Math.max(0, DAILY_LIMIT - used) : undefined });
}

/**
 * Creates a photographic impression of the customer's bouquet with an image
 * model. The prompt is built on the server from validated, structured data —
 * free text from the browser never reaches the model.
 */
export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "AI photos are not enabled on this store." }, { status: 503 });

  const { supabase, user, used } = await usage();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  if (used >= DAILY_LIMIT) return NextResponse.json({ error: "You’ve used today’s AI photos. Try again tomorrow." }, { status: 429 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid bouquet." }, { status: 422 });

  const groups = new Map<string, number>();
  for (const f of parsed.data.flowers) {
    const k = `${f.material}|${f.form.replace(/^(brick|chenille)-/, "")}|${f.color}`;
    groups.set(k, (groups.get(k) ?? 0) + 1);
  }
  const list = [...groups.entries()]
    .map(([k, n]) => {
      const [material, form, color] = k.split("|");
      return `${n} ${form.replace("knit-bloom", "round bloom")}${n > 1 ? "s" : ""} in colour ${color} — ${MATERIAL_WORDS[material as keyof typeof MATERIAL_WORDS]}`;
    })
    .join("; ");
  const mats = [...new Set(parsed.data.flowers.map((f) => MATERIAL_BY_ID[f.material].short.toLowerCase()))].join(", ");

  const prompt = `Luxury editorial product photograph of a single hand-tied bouquet made only of handmade (not real) flowers: ${list}. Materials: ${mats}. Wrapping: ${parsed.data.wrapping}. Soft warm studio light, ivory background, shallow depth of field, no text, no logos, no people.`;

  await supabase.from("ai_preview_usage").insert({ user_id: user.id });

  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1", prompt, size: "1024x1024", n: 1 }),
  });
  if (!res.ok) {
    console.error("Image generation failed", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ error: "The AI service couldn’t create the photo right now." }, { status: 502 });
  }
  const json = (await res.json()) as { data?: { b64_json?: string; url?: string }[] };
  const item = json.data?.[0];
  const image = item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url;
  if (!image) return NextResponse.json({ error: "The AI service returned no image." }, { status: 502 });
  return NextResponse.json({ image, remaining: Math.max(0, DAILY_LIMIT - used - 1) });
}
