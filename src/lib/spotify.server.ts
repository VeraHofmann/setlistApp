// Server-only Spotify helpers. Never import in client code.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_API = "https://api.spotify.com/v1";

export const SPOTIFY_SCOPES = [
  "user-read-private",
  "user-read-email",
  "user-top-read",
  "user-read-recently-played",
  "user-library-read",
  "user-follow-read",
  "playlist-read-private",
].join(" ");

export function getSpotifyEnv() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(
      "Spotify-Konfiguration fehlt. Bitte SPOTIFY_CLIENT_ID und SPOTIFY_CLIENT_SECRET hinterlegen.",
    );
  }
  return { clientId, clientSecret };
}

export async function exchangeCodeForTokens(params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
}) {
  const { clientId, clientSecret } = getSpotifyEnv();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code: params.code,
    redirect_uri: params.redirectUri,
    client_id: clientId,
    code_verifier: params.codeVerifier,
  });
  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(`${clientId}:${clientSecret}`),
    },
    body,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify Token-Tausch fehlgeschlagen: ${res.status} ${text}`);
  }
  return (await res.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    scope: string;
    token_type: string;
  };
}

export async function refreshSpotifyToken(refreshToken: string) {
  const { clientId, clientSecret } = getSpotifyEnv();
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
  });
  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + btoa(`${clientId}:${clientSecret}`),
    },
    body,
  });
  if (!res.ok) throw new Error(`Spotify Refresh fehlgeschlagen: ${res.status}`);
  return (await res.json()) as {
    access_token: string;
    expires_in: number;
    scope?: string;
    refresh_token?: string;
  };
}

export async function getValidAccessToken(userId: string): Promise<string> {
  const { data, error } = await supabaseAdmin
    .from("spotify_tokens")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Spotify nicht verbunden");

  const expiresAt = new Date(data.expires_at).getTime();
  if (expiresAt - Date.now() > 60_000) return data.access_token;

  const refreshed = await refreshSpotifyToken(data.refresh_token);
  const newExpires = new Date(Date.now() + refreshed.expires_in * 1000).toISOString();
  await supabaseAdmin
    .from("spotify_tokens")
    .update({
      access_token: refreshed.access_token,
      refresh_token: refreshed.refresh_token ?? data.refresh_token,
      expires_at: newExpires,
      scope: refreshed.scope ?? data.scope,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);
  return refreshed.access_token;
}

export async function spotifyGet<T>(userId: string, path: string): Promise<T> {
  const token = await getValidAccessToken(userId);
  const res = await fetch(`${SPOTIFY_API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify API ${path}: ${res.status} ${text}`);
  }
  return (await res.json()) as T;
}

export type SpotifyArtist = {
  id: string;
  name: string;
  genres: string[];
  popularity: number;
  images: Array<{ url: string }>;
};

export async function fetchTopArtists(userId: string, timeRange: "short_term" | "medium_term" | "long_term") {
  const data = await spotifyGet<{ items: SpotifyArtist[] }>(
    userId,
    `/me/top/artists?time_range=${timeRange}&limit=50`,
  );
  return data.items;
}

export async function fetchSpotifyProfile(accessToken: string) {
  const res = await fetch(`${SPOTIFY_API}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Spotify /me: ${res.status}`);
  return (await res.json()) as { id: string; display_name: string; product: string; email?: string };
}
