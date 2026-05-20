import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Logo, SetlistIcon } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { buildSpotifyAuthorizeUrl } from "@/lib/spotify.functions";
import { pkceChallengeFromVerifier, randomString } from "@/lib/pkce";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/connect-spotify")({
  head: () => ({ meta: [{ title: "Spotify verbinden — setlist" }] }),
  component: ConnectSpotifyPage,
});

const dataPoints = [
  "Profil und Account-Typ",
  "Top-Künstler und Top-Songs",
  "Zuletzt gespielte Tracks",
  "Bibliothek (Songs, Alben)",
  "Gefolgte Künstler",
  "Playlists",
];

function ConnectSpotifyPage() {
  const navigate = useNavigate();
  const authorizeFn = useServerFn(buildSpotifyAuthorizeUrl);
  const [loading, setLoading] = useState(false);

  const handleConnect = async () => {
    setLoading(true);
    try {
      const verifier = randomString(64);
      const state = randomString(16);
      const challenge = await pkceChallengeFromVerifier(verifier);
      sessionStorage.setItem("setlist:pkce_verifier", verifier);
      sessionStorage.setItem("setlist:pkce_state", state);
      const { url } = await authorizeFn({
        data: {
          codeChallenge: challenge,
          state,
          redirectUri: `${window.location.origin}/auth/spotify/callback`,
        },
      });
      window.location.href = url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Spotify-Verbindung fehlgeschlagen.";
      toast.error(msg);
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center pt-12 text-center">
      <SetlistIcon size={56} />
      <h1 className="mt-8 text-3xl font-medium tracking-tight">
        Verbinde dein Spotify-Konto
      </h1>
      <p className="mt-3 text-muted-foreground">
        Wir finden Konzerte, die zu deinem Geschmack passen.
      </p>

      <Button size="lg" className="mt-8 w-full" onClick={handleConnect} disabled={loading}>
        {loading ? "Öffne Spotify…" : "Mit Spotify verbinden"}
      </Button>
      <button
        type="button"
        className="mt-3 text-xs text-muted-foreground underline-offset-4 hover:underline"
        onClick={() => navigate({ to: "/kalender" })}
      >
        Überspringen
      </button>

      <div className="mt-12 w-full rounded-lg border border-border bg-surface p-5 text-left">
        <p className="text-caption">Wir lesen</p>
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {dataPoints.map((d) => (
            <li key={d} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-muted-foreground" />
              {d}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-12 flex items-center gap-2 text-xs text-muted-foreground">
        <Logo size={18} />
      </div>
    </div>
  );
}
