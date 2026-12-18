import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] flex-col items-start justify-center bg-cream px-5 pt-[var(--header-h)] md:px-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <p className="eyebrow text-burgundy">404</p>
        <h1 className="mt-6 font-display text-[clamp(2.8rem,7vw,6rem)] leading-none">
          This petal <em className="font-editorial">drifted away.</em>
        </h1>
        <Link href="/" className="btn btn-solid mt-12">
          Back to FLORÉA <span className="btn-arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
