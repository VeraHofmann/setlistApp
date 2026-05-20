import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef } from "react";
import { exchangeSpotifyCode } from "@/lib/spotify.functions";
import { toast } from "sonner";
import { SetlistIcon } from "@/components/brand";

export const Route = createFileRoute("/auth/spotify/callback")({
  validateSearch: (s: Record<string, unknown>) => ({
    code: typeof s.code === "string" ? s.code : undefined,
    state: typeof s.state === "string" ? s.state : undefined,
    error: typeof s.error === "string" ? s.error : undefined,
  }),
  component: SpotifyCallback,
});

function SpotifyCallback() {
  const navigate = useNavigate();
  const { code, state, error } = Route.useSearch();
  const exchangeFn = useServerFn(exchangeSpotifyCode);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    (async () => {
      if (error) {
        toast.error(`Spotify-Anmeldung abgebrochen: ${error}`);
        navigate({ to: "/connect-spotify" });
        return;
      }
      const verifier = sessionStorage.getItem("setlist:pkce_verifier");
      const expectedState = sessionStorage.getItem("setlist:pkce_state");
      if (!code || !verifier || state !== expectedState) {
        toast.error("Spotify-Antwort ungültig.");
        navigate({ to: "/connect-spotify" });
        return;
      }
      try {
        await exchangeFn({
          data: {
            code,
            codeVerifier: verifier,
            redirectUri: `${window.location.origin}/auth/spotify/callback`,
          },
        });
        sessionStorage.removeItem("setlist:pkce_verifier");
        sessionStorage.removeItem("setlist:pkce_state");
        navigate({ to: "/sync" });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Spotify-Verbindung fehlgeschlagen.");
        navigate({ to: "/connect-spotify" });
      }
    })();
  }, [code, state, error, navigate, exchangeFn]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <SetlistIcon size={40} />
        <p className="text-sm text-muted-foreground">Verbinde mit Spotify…</p>
      </div>
    </div>
  );
}
