import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <section className="flex min-h-[80vh] flex-col items-start justify-center bg-cream px-5 pt-[var(--header-h)] md:px-10">
      <div className="mx-auto w-full max-w-[1600px]">
        <p className="eyebrow text-burgundy">404</p>
        <h1 className="mt-6 font-display text-[clamp(2.8rem,7vw,6rem)] leading-none">
          {t.notFound.title1} <em className="font-editorial">{t.notFound.title2}</em>
        </h1>
        <Link href="/" className="btn btn-solid mt-12">
          {t.notFound.back} <span className="btn-arrow">→</span>
        </Link>
      </div>
    </section>
  );
}
