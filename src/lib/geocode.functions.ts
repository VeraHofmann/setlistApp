import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

/**
 * Geocoded eine deutsche PLZ via Nominatim (OpenStreetMap) und speichert
 * Koordinaten + Radius am User-Profil.
 */
export const saveUserLocation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { plz: string; radiusKm: number }) =>
    z
      .object({
        plz: z.string().regex(/^\d{5}$/u, "Bitte eine fünfstellige PLZ angeben."),
        radiusKm: z.number().int().min(10).max(200),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("postalcode", data.plz);
    url.searchParams.set("country", "Germany");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");

    const res = await fetch(url, {
      headers: { "User-Agent": "setlist-app/1.0 (contact@setlist.app)" },
    });
    if (!res.ok) throw new Error(`Geocoding fehlgeschlagen: ${res.status}`);
    const results = (await res.json()) as Array<{ lat: string; lon: string }>;
    if (results.length === 0) throw new Error("Diese PLZ konnten wir nicht finden.");

    const lat = parseFloat(results[0].lat);
    const lon = parseFloat(results[0].lon);

    const { error } = await supabaseAdmin
      .from("user_profiles")
      .update({
        plz: data.plz,
        radius_km: data.radiusKm,
        latitude: lat,
        longitude: lon,
        updated_at: new Date().toISOString(),
      })
      .eq("id", context.userId);
    if (error) throw error;

    return { lat, lon };
  });
