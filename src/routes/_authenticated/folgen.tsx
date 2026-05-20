import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/folgen")({
  head: () => ({ meta: [{ title: "Folgen — setlist" }] }),
  component: () => (
    <div>
      <p className="text-caption">Du folgst</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">Artists und Venues</h1>
      <p className="mt-2 text-muted-foreground">
        Hier verwaltest du, wem du folgst. Wird mit dem Spotify-Sync befüllt.
      </p>
    </div>
  ),
});
