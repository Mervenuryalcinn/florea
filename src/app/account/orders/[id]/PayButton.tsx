"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";

export function PayButton({ orderId, tone = "solid" }: { orderId: string; tone?: "solid" | "light" }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(false);
          try {
            const res = await fetch("/api/payments/iyzico/start", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId }),
            });
            const json = (await res.json()) as { url?: string };
            if (res.ok && json.url) return window.location.assign(json.url);
            setError(true);
          } catch {
            setError(true);
          }
          setBusy(false);
        }}
        className={`btn ${tone === "light" ? "bg-ivory text-charcoal hover:bg-champagne" : "btn-solid"} disabled:opacity-50`}
      >
        {busy ? t.order.paying : t.order.payNow} <span className="btn-arrow">→</span>
      </button>
      {error && <p className={`mt-2 text-sm ${tone === "light" ? "text-champagne" : "text-burgundy"}`}>{t.order.payError}</p>}
    </div>
  );
}
