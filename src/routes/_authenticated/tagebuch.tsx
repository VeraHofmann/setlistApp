import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/tagebuch")({
  head: () => ({ meta: [{ title: "Tagebuch — setlist" }] }),
  component: () => (
    <div>
      <p className="text-caption">Konzerttagebuch</p>
      <h1 className="mt-2 text-3xl font-medium tracking-tight">Interessiert, gehe hin, besucht</h1>
      <p className="mt-2 text-muted-foreground">
        Deine gemerkten und besuchten Shows. Notizen kannst du nach jedem Konzert ergänzen.
      </p>
    </div>
  ),
});
