import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  SPOTIFY_SCOPES,
  exchangeCodeForTokens,
  fetchSpotifyProfile,
  fetchTopArtists,
  getSpotifyEnv,
} from "./spotify.server";

/**
 * Bereitet die Spotify-Autorisierungs-URL vor.
 * Der Code-Verifier wird vom Client erzeugt (PKCE) und beim Callback wieder mitgeschickt.
 */
export const buildSpotifyAuthorizeUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { codeChallenge: string; redirectUri: string; state: string }) =>
    z
      .object({
        codeChallenge: z.string().min(10),
        redirectUri: z.string().url(),
        state: z.string().min(8),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { clientId } = getSpotifyEnv();
    const params = new URLSearchParams({
      client_id: clientId,
      response_type: "code",
      redirect_uri: data.redirectUri,
      code_challenge_method: "S256",
      code_challenge: data.codeChallenge,
      scope: SPOTIFY_SCOPES,
      state: data.state,
    });
    return { url: `https://accounts.spotify.com/authorize?${params.toString()}` };
  });

/**
 * Tauscht Authorization Code gegen Tokens, speichert sie server-seitig
 * und aktualisiert das Userprofil.
 */
export const exchangeSpotifyCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { code: string; codeVerifier: string; redirectUri: string }) =>
    z
      .object({
        code: z.string().min(5),
        codeVerifier: z.string().min(10),
        redirectUri: z.string().url(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const tokens = await exchangeCodeForTokens(data);
    const profile = await fetchSpotifyProfile(tokens.access_token);
    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

    await supabaseAdmin.from("spotify_tokens").upsert({
      user_id: userId,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: expiresAt,
      scope: tokens.scope,
      updated_at: new Date().toISOString(),
    });

    await supabaseAdmin
      .from("user_profiles")
      .update({
        spotify_id: profile.id,
        spotify_account_type: profile.product,
        spotify_connected_at: new Date().toISOString(),
        display_name: profile.display_name ?? undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    return { ok: true as const };
  });

/**
 * Lädt Top-Artists aus 3 Zeitfenstern, leitet daraus Genres ab,
 * und speichert beide Tabellen idempotent.
 */
export const syncSpotifyTopData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const ranges = ["short_term", "medium_term", "long_term"] as const;

    const artistMap = new Map<string, { name: string; genres: string[]; image?: string; popularity: number; range: typeof ranges[number] }>();
    for (const range of ranges) {
      const items = await fetchTopArtists(userId, range);
      for (const a of items) {
        const existing = artistMap.get(`${a.id}:${range}`);
        if (!existing) {
          artistMap.set(`${a.id}:${range}`, {
            name: a.name,
            genres: a.genres,
            image: a.images?.[0]?.url,
            popularity: a.popularity,
            range,
          });
        }
      }
    }

    // Genres aggregieren
    const genreCount = new Map<string, number>();
    const allArtists = new Map<string, { name: string; genres: string[]; image?: string; popularity: number; range: typeof ranges[number] }>();
    for (const [key, v] of artistMap) {
      const [spotifyId] = key.split(":");
      allArtists.set(spotifyId + ":" + v.range, { ...v });
      for (const g of v.genres) {
        genreCount.set(g, (genreCount.get(g) ?? 0) + 1);
      }
    }

    // Artists upsert
    const artistRows = Array.from(artistMap.entries()).map(([key, v]) => {
      const [spotifyId] = key.split(":");
      return {
        user_id: userId,
        artist_spotify_id: spotifyId,
        artist_name: v.name,
        genres: v.genres,
        image_url: v.image ?? null,
        popularity_score: v.popularity,
        time_range: v.range,
        is_enabled: true,
      };
    });

    if (artistRows.length > 0) {
      const { error } = await supabaseAdmin
        .from("user_top_artists")
        .upsert(artistRows, { onConflict: "user_id,artist_spotify_id,time_range" });
      if (error) throw error;
    }

    // Top 15 Genres
    const topGenres = Array.from(genreCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15);

    if (topGenres.length > 0) {
      const { error } = await supabaseAdmin
        .from("user_top_genres")
        .upsert(
          topGenres.map(([name, weight]) => ({
            user_id: userId,
            genre_name: name,
            weight,
            is_enabled: true,
          })),
          { onConflict: "user_id,genre_name" },
        );
      if (error) throw error;
    }

    return { artistsImported: artistRows.length, genresImported: topGenres.length };
  });

export const getSpotifyStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await supabaseAdmin
      .from("user_profiles")
      .select("spotify_id, spotify_connected_at, plz, radius_km")
      .eq("id", context.userId)
      .maybeSingle();
    return {
      connected: !!data?.spotify_id,
      connectedAt: data?.spotify_connected_at ?? null,
      plz: data?.plz ?? null,
      radiusKm: data?.radius_km ?? 50,
    };
  });
