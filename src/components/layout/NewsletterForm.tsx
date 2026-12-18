"use client";

import { useState } from "react";
import { ArrowIcon } from "./Icons";

type Status = { kind: "idle" | "sending" | "ok" | "info" | "error"; message?: string };

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent }),
      });
      const data = (await res.json()) as { ok: boolean; message: string; configured?: boolean };
      if (!res.ok || !data.ok) {
        setStatus({ kind: data.configured === false ? "info" : "error", message: data.message });
        return;
      }
      setStatus({ kind: "ok", message: data.message });
      setEmail("");
    } catch {
      setStatus({ kind: "error", message: "Something went wrong. Please try again." });
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="flex items-center border-b border-ivory/30 focus-within:border-champagne">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="w-full bg-transparent py-3 text-[0.95rem] placeholder:text-ivory/40 focus:outline-none"
        />
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="flex h-10 w-10 shrink-0 items-center justify-center text-champagne disabled:opacity-40"
          aria-label="Subscribe"
        >
          <ArrowIcon />
        </button>
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ivory/55">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-[#C4A77D]"
        />
        I agree to receive emails from FLORÉA and have read the privacy notice (KVKK). I can unsubscribe at any time.
      </label>
      <p aria-live="polite" className="min-h-5 text-xs">
        {status.message && (
          <span className={status.kind === "error" ? "text-rose" : "text-champagne"}>{status.message}</span>
        )}
      </p>
    </form>
  );
}
