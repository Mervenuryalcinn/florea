import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="FLORÉA — home"
      className={`group inline-flex flex-col items-center leading-none ${className}`}
    >
      <span className="font-display text-[1.55rem] font-normal tracking-[0.34em] pl-[0.34em] md:text-[1.8rem]">
        FLORÉA
      </span>
      <span className="mt-1.5 font-editorial text-[0.8rem] italic tracking-[0.12em] opacity-70 transition-opacity duration-500 group-hover:opacity-100">
        Flowers Beyond Time
      </span>
    </Link>
  );
}
