import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { plannedPages } from "@/lib/site";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.keys(plannedPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = plannedPages[slug];
  return page ? { title: page.title, robots: { index: false } } : {};
}

/** Honest placeholder for pages scheduled in later build stages. */
export default async function PlannedPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = plannedPages[slug];
  if (!page) notFound();

  return (
    <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-cream px-5 pt-[var(--header-h)] md:px-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[10vw] top-1/2 h-[70vw] w-[70vw] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,166,167,0.35),transparent_62%)]"
      />
      <div className="relative mx-auto w-full max-w-[1600px]">
        <p className="eyebrow text-burgundy">In the atelier · Stage {page.stage}</p>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.95]">{page.title}</h1>
        <p className="mt-8 max-w-xl font-editorial text-2xl italic leading-snug text-charcoal/75">{page.summary}</p>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-mist">
          This page is being prepared and will open in build stage {page.stage}. Nothing here is simulated — it simply
          isn’t built yet.
        </p>
        <Link href="/" className="btn btn-solid mt-12">
          Return to the gallery <span className="btn-arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
