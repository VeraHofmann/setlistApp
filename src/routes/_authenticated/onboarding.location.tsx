import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { saveUserLocation } from "@/lib/geocode.functions";
import { syncConcertsForUser } from "@/lib/ticketmaster.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/onboarding/location")({
  head: () => ({ meta: [{ title: "Standort — setlist" }] }),
  component: LocationPage,
});

function LocationPage() {
  const navigate = useNavigate();
  const saveFn = useServerFn(saveUserLocation);
  const syncFn = useServerFn(syncConcertsForUser);
  const [plz, setPlz] = useState("");
  const [radius, setRadius] = useState(50);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveFn({ data: { plz, radiusKm: radius } });
      toast.success("Standort gespeichert. Wir suchen passende Konzerte…");
      // Best-effort: Konzerte direkt synchronisieren.
      syncFn({}).catch((err: unknown) => console.error("Concert sync deferred:", err));
      navigate({ to: "/kalender" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Konnte Standort nicht speichern.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md pt-6">
      <p className="text-caption">Schritt 2 von 2</p>
      <h1 className="mt-1 text-3xl font-medium tracking-tight">Wo bist du zu Hause?</h1>
      <p className="mt-2 text-muted-foreground">
        Wir zeigen dir Konzerte im Umkreis deiner Postleitzahl.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="space-y-1.5">
          <Label htmlFor="plz">Postleitzahl</Label>
          <Input
            id="plz"
            inputMode="numeric"
            maxLength={5}
            value={plz}
            onChange={(e) => setPlz(e.target.value.replace(/\D/g, ""))}
            placeholder="z. B. 10115"
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="radius">Umkreis</Label>
            <span className="text-sm text-muted-foreground">{radius} km</span>
          </div>
          <input
            id="radius"
            type="range"
            min={10}
            max={200}
            step={10}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full accent-foreground"
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading || plz.length !== 5}>
          {loading ? "Speichere…" : "Konzerte finden"}
        </Button>
      </form>
    </div>
  );
}
