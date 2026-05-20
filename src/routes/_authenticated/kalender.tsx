import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Concert = {
  id: string;
  artist_name: string;
  venue_name: string | null;
  city: string | null;
  event_date: string;
  ticket_url: string | null;
  image_url: string | null;
  status: string;
};

export const Route = createFileRoute("/_authenticated/kalender")({
  head: () => ({ meta: [{ title: "Kalender — setlist" }] }),
  component: CalendarPage,
});

function CalendarPage() {
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("concerts")
        .select("id, artist_name, venue_name, city, event_date, ticket_url, image_url, status")
        .gte("event_date", new Date().toISOString())
        .order("event_date", { ascending: true })
        .limit(50);
      setConcerts(data ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Lade…</p>;
  }

  if (concerts.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-caption">Diesen Monat</p>
        <h1 className="text-3xl font-medium tracking-tight">Dein Konzertkalender</h1>
        <div className="mt-8 rounded-lg border border-border bg-surface p-12 text-center">
          <p className="text-muted-foreground">
            Noch keine Konzerte. Verbinde Spotify und setze deine PLZ.
          </p>
          <Button asChild className="mt-6">
            <Link to="/connect-spotify">Spotify verbinden</Link>
          </Button>
        </div>
      </div>
    );
  }

  const grouped = groupByMonth(concerts);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-caption">{concerts.length} kommende Shows</p>
        <h1 className="text-3xl font-medium tracking-tight">Dein Konzertkalender</h1>
      </div>

      {Object.entries(grouped).map(([month, items]) => (
        <section key={month} className="space-y-3">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            {month}
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
            {items.map((c) => (
              <li key={c.id} className="flex items-center gap-4 p-4">
                <div className="flex h-14 w-14 flex-shrink-0 flex-col items-center justify-center rounded-md bg-muted text-foreground">
                  <span className="text-xs uppercase text-muted-foreground">
                    {new Date(c.event_date).toLocaleString("de-DE", { month: "short" })}
                  </span>
                  <span className="text-lg font-medium leading-none">
                    {new Date(c.event_date).getDate()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium">{c.artist_name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {[c.venue_name, c.city].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {c.ticket_url && (
                  <a
                    href={c.ticket_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-pill border border-border px-3 py-1.5 text-xs text-foreground hover:bg-muted"
                  >
                    Tickets
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function groupByMonth(items: Concert[]) {
  const out: Record<string, Concert[]> = {};
  for (const c of items) {
    const key = new Date(c.event_date).toLocaleString("de-DE", { month: "long", year: "numeric" });
    (out[key] ??= []).push(c);
  }
  return out;
}
