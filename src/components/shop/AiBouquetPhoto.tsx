"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FlowerSpec } from "@/lib/catalog/types";
import { useT } from "@/lib/i18n/client";

type Status = { configured: boolean; remaining?: number };

/**
 * Optional AI photo of the bouquet. Works only when the store owner has set an
 * image-generation key on the server; otherwise it says so plainly.
 */
export function AiBouquetPhoto({ specs, signedIn, wrapping }: { specs: FlowerSpec[]; signedIn: boolean; wrapping: string }) {
  const { t } = useT();
  const a = t.ai;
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
      if (!res.ok || !data.image) throw new Error(a.failed);
      setImage(data.image);
      setStatus((s) => (s ? { ...s, remaining: data.remaining } : s));
    } catch (e) {
      setError(e instanceof Error ? e.message : a.failed);
    } finally {
      setBusy(false);
    }
  }

  if (!status) return null;

  return (
    <div className="mt-3 rounded-[3px] border border-charcoal/10 px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{a.title}</p>
          <p className="text-xs text-charcoal/55">
            {!status.configured ? a.off : !signedIn ? a.signIn : a.on(status.remaining)}
          </p>
        </div>
        {status.configured &&
          (signedIn ? (
            <button type="button" onClick={generate} disabled={busy || status.remaining === 0} className="btn btn-ghost px-5 py-2.5 disabled:opacity-40">
              {busy ? a.creating : image ? a.another : a.create}
            </button>
          ) : (
            <Link href="/login?next=/cart" className="btn btn-ghost px-5 py-2.5">
              {a.signInBtn}
            </Link>
          ))}
      </div>
      {error && <p className="mt-3 text-sm text-burgundy">{error}</p>}
      {image && (
        <figure className="mt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={a.alt} className="w-full rounded-[3px]" />
          <figcaption className="mt-2 text-xs text-charcoal/55">
            {a.caption}
          </figcaption>
        </figure>
      )}
    </div>
  );
}
