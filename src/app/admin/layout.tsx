import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Every admin page is guarded here and again by the database (RLS + is_admin() in each function). */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = await getT();
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    return (
      <div className="px-5 pb-32 pt-[calc(var(--header-h)+5rem)] md:px-10">
        <div className="mx-auto max-w-xl rounded-[3px] bg-cream px-8 py-14">
          <p className="eyebrow text-burgundy">{t.admin.title}</p>
          <p className="mt-4 font-display text-3xl">{t.admin.noAccess}</p>
          <Link href="/" className="btn btn-solid mt-8">
            {t.notFound.back}
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="px-5 pb-32 pt-[calc(var(--header-h)+2.5rem)] md:px-10">
      <div className="mx-auto grid max-w-[1600px] gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <p className="eyebrow text-burgundy">FLORÉA · {t.admin.title}</p>
          <AdminNav />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
