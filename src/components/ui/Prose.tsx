import type { ReactNode } from "react";

export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-32 text-[1.02rem] leading-relaxed text-charcoal/80 md:px-0 [&_h2]:mb-4 [&_h2]:mt-14 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-charcoal [&_li]:mb-2 [&_p]:mb-5 [&_strong]:font-medium [&_strong]:text-charcoal [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </div>
  );
}
