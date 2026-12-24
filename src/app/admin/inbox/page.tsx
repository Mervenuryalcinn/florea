import { supabaseServer } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { dateFormatter } from "@/lib/orders";

export default async function AdminInbox() {
  const { t, locale } = await getT();
  const a = t.admin;
  const supabase = await supabaseServer();
  const [{ data: messages }, { data: subs }, { data: news, count: newsCount }] = await Promise.all([
    supabase.from("contact_messages").select("id, name, email, topic, message, created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("subscription_requests").select("id, email, frequency, material, size, palette, created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("newsletter_subscribers").select("id, email, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(200),
  ]);
  const date = dateFormatter(locale, true);

  return (
    <div className="space-y-14">
      <h1 className="font-display text-4xl">{a.nav.inbox}</h1>

      <section>
        <h2 className="font-display text-2xl">{a.contactMessages}</h2>
        {!messages?.length ? (
          <p className="mt-3 text-sm text-charcoal/55">{a.nothing}</p>
        ) : (
          <ul className="mt-4 divide-y divide-charcoal/10 border-y border-charcoal/10">
            {messages.map((m) => (
              <li key={m.id} className="py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="font-medium">
                    {m.name} ·{" "}
                    <a href={`mailto:${m.email}`} className="link-line font-normal">
                      {m.email}
                    </a>
                  </p>
                  <p className="text-xs text-charcoal/50">
                    {t.contact.topics[m.topic as keyof typeof t.contact.topics] ?? m.topic} · {date.format(new Date(m.created_at))}
                  </p>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal/80">{m.message}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl">{a.subscriptionRequests}</h2>
        {!subs?.length ? (
          <p className="mt-3 text-sm text-charcoal/55">{a.nothing}</p>
        ) : (
          <ul className="mt-4 divide-y divide-charcoal/10 border-y border-charcoal/10 text-sm">
            {subs.map((s) => (
              <li key={s.id} className="flex flex-wrap justify-between gap-3 py-4">
                <a href={`mailto:${s.email}`} className="link-line">
                  {s.email}
                </a>
                <span className="text-charcoal/65">
                  {t.subscription.freq[s.frequency as keyof typeof t.subscription.freq] ?? s.frequency} · {s.material} · {s.size} · {s.palette}
                </span>
                <span className="text-xs text-charcoal/50">{date.format(new Date(s.created_at))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl">
          {a.newsletter} <span className="text-charcoal/45">({newsCount ?? 0})</span>
        </h2>
        {!news?.length ? (
          <p className="mt-3 text-sm text-charcoal/55">{a.nothing}</p>
        ) : (
          <ul className="mt-4 columns-1 gap-8 text-sm sm:columns-2 lg:columns-3">
            {news.map((n) => (
              <li key={n.id} className="py-1">
                {n.email}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
