import type { ReactNode } from "react";

export function PageIntro({
  eyebrow,
  title,
  lead,
  children,
  tone = "ivory",
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  tone?: "ivory" | "cream";
}) {
  return (
    <section className={`px-5 pb-10 pt-[calc(var(--header-h)+3.5rem)] md:px-10 md:pb-14 ${tone === "cream" ? "bg-cream" : ""}`}>
      <div className="mx-auto max-w-[1600px]">
        <p className="eyebrow text-burgundy">{eyebrow}</p>
        <h1 className="mt-5 max-w-5xl font-display text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.96] tracking-[-0.01em]">{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-charcoal/70">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
