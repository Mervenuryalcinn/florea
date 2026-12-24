import Image from "next/image";
import type { ReactNode } from "react";

/** Split-screen layout for sign-in pages: form on one side, a bouquet on the other. */
export function AuthShell({ title, lead, quote, children }: { title: ReactNode; lead?: ReactNode; quote: string; children: ReactNode }) {
  return (
    <section className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex items-center px-5 pb-16 pt-[calc(var(--header-h)+2.5rem)] md:px-10">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-[clamp(2.4rem,4vw,3.4rem)] leading-[1]">{title}</h1>
          {lead && <p className="mt-4 text-charcoal/65">{lead}</p>}
          <div className="mt-10">{children}</div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-[#efe8de] lg:block">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(217,166,167,0.35),transparent_70%)]" />
        <Image src="/catalog/everlasting-garden/bouquet.webp" alt="" fill sizes="50vw" priority className="object-contain p-[10%]" />
        <p className="absolute bottom-10 left-10 right-10 font-editorial text-2xl italic text-charcoal/70">{quote}</p>
      </div>
    </section>
  );
}

export function Field({
  label,
  hint,
  error,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string }) {
  const id = input.id ?? input.name;
  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 block text-charcoal/60">
        {label}
      </label>
      <input
        id={id}
        {...input}
        aria-invalid={Boolean(error)}
        className="w-full rounded-[3px] border border-charcoal/20 bg-ivory px-4 py-3.5 text-[0.95rem] transition placeholder:text-charcoal/35 focus:border-charcoal focus:outline-none aria-[invalid=true]:border-burgundy"
      />
      {(error || hint) && <p className={`mt-1.5 text-xs ${error ? "text-burgundy" : "text-charcoal/50"}`}>{error ?? hint}</p>}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: ReactNode }) {
  const styles = {
    info: "bg-cream text-charcoal",
    error: "bg-[#f6e3e6] text-burgundy",
    success: "bg-[#e5ede6] text-forest",
  }[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-[3px] px-4 py-3 text-sm leading-relaxed ${styles}`}>
      {children}
    </p>
  );
}
