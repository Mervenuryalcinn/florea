"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Field, Notice } from "@/components/auth/AuthShell";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await supabaseBrowser().auth.signOut();
        router.replace("/");
        router.refresh();
      }}
      className="btn btn-ghost"
    >
      Sign out
    </button>
  );
}

export function ProfileForm({ userId, name, phone }: { userId: string; name: string; phone: string }) {
  const [form, setForm] = useState({ name, phone });
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("saving");
        const { error } = await supabaseBrowser()
          .from("profiles")
          .update({ full_name: form.name.trim().slice(0, 80), phone: form.phone.trim().slice(0, 40), updated_at: new Date().toISOString() })
          .eq("id", userId);
        setStatus(error ? "error" : "saved");
      }}
      className="space-y-5"
    >
      <Field label="Full name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      {status === "saved" && <Notice tone="success">Saved.</Notice>}
      {status === "error" && <Notice tone="error">Couldn’t save. Please try again.</Notice>}
      <button type="submit" disabled={status === "saving"} className="btn btn-solid disabled:opacity-50">
        {status === "saving" ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}
