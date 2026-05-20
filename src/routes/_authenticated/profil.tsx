import { createFileRoute, useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/use-session";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({ meta: [{ title: "Profil — setlist" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const router = useRouter();
  const { user } = useSession();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/login" });
  };

  return (
    <div className="max-w-2xl space-y-10">
      <div>
        <p className="text-caption">Profil</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight">
          {user?.user_metadata?.full_name ?? "Dein Profil"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
      </div>

      <Section title="Mein Geschmack" hint="Top Artists und Genres aus Spotify.">
        <p className="text-sm text-muted-foreground">
          Wird nach dem Spotify-Sync befüllt.
        </p>
      </Section>

      <Section title="Mein Standort" hint="PLZ und Radius für Konzert-Empfehlungen.">
        <p className="text-sm text-muted-foreground">Noch nicht gesetzt.</p>
      </Section>

      <Section title="Spotify" hint="Verbindung zu deinem Streaming-Account.">
        <p className="text-sm text-muted-foreground">Noch nicht verbunden.</p>
      </Section>

      <Section title="Account">
        <Button variant="destructive" onClick={handleSignOut}>
          Abmelden
        </Button>
      </Section>
    </div>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-6">
      <div className="mb-4">
        <h2 className="text-lg font-medium">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
