import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { syncSpotifyTopData } from "@/lib/spotify.functions";
import { SetlistIcon } from "@/components/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/sync")({
  head: () => ({ meta: [{ title: "Synchronisiere — setlist" }] }),
  component: SyncPage,
});

const steps = [
  "Wir holen deine Top-Künstler…",
  "Wir analysieren deine Lieblings-Genres…",
  "Wir bereiten dein Setlist vor…",
];

function SyncPage() {
  const navigate = useNavigate();
  const syncFn = useServerFn(syncSpotifyTopData);
  const ran = useRef(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const interval = setInterval(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 1200);
    (async () => {
      try {
        await syncFn({});
        clearInterval(interval);
        navigate({ to: "/onboarding/genres" });
      } catch (err) {
        clearInterval(interval);
        toast.error(err instanceof Error ? err.message : "Synchronisierung fehlgeschlagen.");
        navigate({ to: "/connect-spotify" });
      }
    })();
    return () => clearInterval(interval);
  }, [navigate, syncFn]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <SetlistIcon size={48} />
      <h1 className="mt-8 text-2xl font-medium tracking-tight">Einen Moment</h1>
      <p className="mt-3 text-muted-foreground transition-opacity">{steps[step]}</p>
      <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/3 animate-pulse bg-primary" />
      </div>
    </div>
  );
}
