"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FlowerSpec } from "@/lib/catalog/types";

type Status = { configured: boolean; remaining?: number };

/**
 * Optional AI photo of the bouquet. Works only when the store owner has set an
 * image-generation key on the server; otherwise it says so plainly.
 */
export function AiBouquetPhoto({ specs, signedIn, wrapping }: { specs: FlowerSpec[]; signedIn: boolean; wrapping: string }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/bouquet-photo")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus({ configured: false }));
  }, [signedIn]);

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/bouquet-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flowers: specs.slice(0, 40).map((s) => ({ material: s.material, form: s.form, color: s.color })),
          wrapping,
        }),
      });
      const data = (await res.json()) as { image?: string; error?: string; remaining?: number };
      if (!res.ok || !data.image) throw new Error(data.error ?? "The photo couldn’t be created.");
      setImage(data.image);
      setStatus((s) => (s ? { ...s, remaining: data.remaining } : s));
    } catch (e) {
      setError(e instanceof Error ? e.message : "The photo couldn’t be created.");
    } finally {
      setBusy(false);
    }
  }

  if (!status) return null;

  return (
    <div className="mt-3 rounded-[3px] border border-charcoal/10 px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">AI photo of your bouquet</p>
          <p className="text-xs text-charcoal/55">
            {!status.configured
              ? "Not enabled on this store yet — the 3D preview above shows your exact selection."
              : !signedIn
                ? "Sign in to create a realistic AI photo (3 per day)."
                : `An AI-generated impression based on your bag${status.remaining !== undefined ? ` · ${status.remaining} left today` : ""}.`}
          </p>
        </div>
        {status.configured &&
          (signedIn ? (
            <button type="button" onClick={generate} disabled={busy || status.remaining === 0} className="btn btn-ghost px-5 py-2.5 disabled:opacity-40">
              {busy ? "Creating…" : image ? "Create another" : "Create AI photo"}
            </button>
          ) : (
            <Link href="/login?next=/cart" className="btn btn-ghost px-5 py-2.5">
              Sign in
            </Link>
          ))}
      </div>
      {error && <p className="mt-3 text-sm text-burgundy">{error}</p>}
      {image && (
        <figure className="mt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="AI-generated impression of your bouquet" className="w-full rounded-[3px]" />
          <figcaption className="mt-2 text-xs text-charcoal/55">
            AI-generated impression — colours and details can differ from the handmade piece. The 3D preview is the accurate one.
          </figcaption>
        </figure>
      )}
    </div>
  );
}
