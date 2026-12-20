"use client";

import { useState } from "react";
import { z } from "zod";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Field, Notice } from "@/components/auth/AuthShell";

const schema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  topic: z.enum(["Order", "Custom commission", "Corporate gifting", "Press", "Other"]),
  message: z.string().trim().min(10, "Please write at least a few words.").max(4000),
});

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", topic: "Order", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) return setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
    setErrors({});
    setStatus("sending");
    const { error } = await supabaseBrowser().from("contact_messages").insert(parsed.data);
    setStatus(error ? "error" : "sent");
  }

  if (status === "sent") return <Notice tone="success">Thank you — your message has reached the atelier. We reply within two working days.</Notice>;

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
      </div>
      <div>
        <label htmlFor="topic" className="eyebrow mb-2 block text-charcoal/60">
          Topic
        </label>
        <select id="topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3.5 focus:border-charcoal focus:outline-none">
          {["Order", "Custom commission", "Corporate gifting", "Press", "Other"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="message" className="eyebrow mb-2 block text-charcoal/60">
          Message
        </label>
        <textarea id="message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3 focus:border-charcoal focus:outline-none" />
        {errors.message && <p className="mt-1.5 text-xs text-burgundy">{errors.message}</p>}
      </div>
      {status === "error" && <Notice tone="error">The message couldn’t be sent. Please try again or email us directly.</Notice>}
      <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-50">
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
