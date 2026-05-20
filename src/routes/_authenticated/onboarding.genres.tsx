import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Genre = { id: string; genre_name: string; weight: number; is_enabled: boolean };

export const Route = createFileRoute("/_authenticated/onboarding/genres")({
  head: () => ({ meta: [{ title: "Genres — setlist" }] }),
  component: GenresPage,
});

function GenresPage() {
  const navigate = useNavigate();
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("user_top_genres")
        .select("id, genre_name, weight, is_enabled")
        .order("weight", { ascending: false });
      if (error) toast.error(error.message);
      setGenres(data ?? []);
      setLoading(false);
    })();
  }, []);

  const toggle = (id: string) =>
    setGenres((g) => g.map((x) => (x.id === id ? { ...x, is_enabled: !x.is_enabled } : x)));

  const handleNext = async () => {
    setSaving(true);
    try {
      const updates = genres.map((g) =>
        supabase.from("user_top_genres").update({ is_enabled: g.is_enabled }).eq("id", g.id),
      );
      await Promise.all(updates);
      navigate({ to: "/onboarding/location" });
    } finally {
      setSaving(false);
    }
  };

  const active = genres.filter((g) => g.is_enabled).length;

  return (
    <div className="mx-auto max-w-xl pt-6">
      <p className="text-caption">Schritt 1 von 2</p>
      <h1 className="mt-1 text-3xl font-medium tracking-tight">Das hörst du gerne</h1>
      <p className="mt-2 text-muted-foreground">
        Wähle die Genres, für die wir dir Konzerte vorschlagen sollen.
      </p>

      {loading ? (
        <p className="mt-8 text-sm text-muted-foreground">Lade…</p>
      ) : genres.length === 0 ? (
        <div className="mt-8 rounded-lg border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          Wir haben noch keine Genres gefunden. Höre etwas auf Spotify und versuche es erneut.
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap gap-2">
          {genres.map((g) => (
            <button
              key={g.id}
              onClick={() => toggle(g.id)}
              className={`rounded-pill border px-4 py-2 text-sm transition-colors ${
                g.is_enabled
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {g.genre_name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-12 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{active} aktiv</p>
        <Button onClick={handleNext} disabled={saving || active === 0}>
          Weiter
        </Button>
      </div>
    </div>
  );
}
