import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { mapEventToConcert, searchEventsByArtist } from "./ticketmaster.server";

/**
 * Sucht für jeden aktivierten Top-Artist Konzerte in Deutschland im Radius
 * des Users und speichert sie in der globalen `concerts`-Tabelle.
 */
export const syncConcertsForUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;

    const [{ data: profile }, { data: artists }] = await Promise.all([
      supabaseAdmin
        .from("user_profiles")
        .select("latitude, longitude, radius_km")
        .eq("id", userId)
        .maybeSingle(),
      supabaseAdmin
        .from("user_top_artists")
        .select("artist_name, artist_spotify_id, is_enabled")
        .eq("user_id", userId)
        .eq("is_enabled", true),
    ]);

    if (!profile?.latitude || !profile.longitude) {
      throw new Error("Bitte zuerst PLZ hinterlegen.");
    }

    const unique = new Map<string, string>();
    for (const a of artists ?? []) unique.set(a.artist_spotify_id, a.artist_name);

    let imported = 0;
    for (const name of unique.values()) {
      const events = await searchEventsByArtist({
        artistName: name,
        lat: profile.latitude,
        lon: profile.longitude,
        radiusKm: profile.radius_km ?? 50,
        countryCode: "DE",
      });
      if (events.length === 0) continue;
      const rows = events.map((e) => mapEventToConcert(e, name));
      const { error } = await supabaseAdmin
        .from("concerts")
        .upsert(rows, { onConflict: "ticketmaster_id" });
      if (error) throw error;
      imported += rows.length;
      // schlankes Throttling
      await new Promise((r) => setTimeout(r, 200));
    }

    return { imported, artists: unique.size };
  });
