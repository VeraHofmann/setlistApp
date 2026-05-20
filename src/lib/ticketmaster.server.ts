// Server-only Ticketmaster Discovery v2 helpers.
const BASE = "https://app.ticketmaster.com/discovery/v2";

export function getTicketmasterKey() {
  const key = process.env.TICKETMASTER_API_KEY;
  if (!key) throw new Error("TICKETMASTER_API_KEY fehlt.");
  return key;
}

export type TMEvent = {
  id: string;
  name: string;
  url?: string;
  dates: {
    start: { dateTime?: string; localDate?: string };
    status?: { code?: string };
  };
  sales?: {
    public?: { startDateTime?: string; endDateTime?: string };
    presales?: Array<{ startDateTime?: string; name?: string }>;
  };
  images?: Array<{ url: string; width: number; height: number; ratio?: string }>;
  _embedded?: {
    venues?: Array<{
      name?: string;
      city?: { name?: string };
      country?: { countryCode?: string };
      location?: { latitude?: string; longitude?: string };
    }>;
    attractions?: Array<{ name: string }>;
  };
};

export async function searchEventsByArtist(opts: {
  artistName: string;
  lat?: number | null;
  lon?: number | null;
  radiusKm?: number;
  countryCode?: string;
}): Promise<TMEvent[]> {
  const key = getTicketmasterKey();
  const url = new URL(`${BASE}/events.json`);
  url.searchParams.set("apikey", key);
  url.searchParams.set("keyword", opts.artistName);
  url.searchParams.set("size", "50");
  url.searchParams.set("sort", "date,asc");
  url.searchParams.set("classificationName", "music");
  if (opts.countryCode) url.searchParams.set("countryCode", opts.countryCode);
  if (opts.lat != null && opts.lon != null) {
    url.searchParams.set("latlong", `${opts.lat},${opts.lon}`);
    if (opts.radiusKm) {
      url.searchParams.set("radius", String(opts.radiusKm));
      url.searchParams.set("unit", "km");
    }
  }
  const startISO = new Date().toISOString().split(".")[0] + "Z";
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 12);
  const endISO = endDate.toISOString().split(".")[0] + "Z";
  url.searchParams.set("startDateTime", startISO);
  url.searchParams.set("endDateTime", endISO);

  const res = await fetch(url);
  if (!res.ok) {
    if (res.status === 429) return []; // rate-limited, skip silently
    throw new Error(`Ticketmaster ${res.status}`);
  }
  const data = (await res.json()) as { _embedded?: { events?: TMEvent[] } };
  return data._embedded?.events ?? [];
}

export function mapEventToConcert(ev: TMEvent, artistName: string) {
  const venue = ev._embedded?.venues?.[0];
  const presale = ev.sales?.presales?.[0]?.startDateTime;
  const sale = ev.sales?.public?.startDateTime;
  const eventDate = ev.dates.start.dateTime ?? ev.dates.start.localDate;
  const status = (() => {
    const code = ev.dates.status?.code;
    if (code === "onsale") return "available";
    if (code === "offsale") return "sold_out";
    if (code === "cancelled") return "cancelled";
    if (code === "postponed" || code === "rescheduled") return "postponed";
    return "available";
  })();
  const image = ev.images?.find((i) => i.ratio === "16_9" && i.width >= 640)?.url ?? ev.images?.[0]?.url;
  return {
    ticketmaster_id: ev.id,
    artist_name: artistName,
    venue_name: venue?.name ?? null,
    city: venue?.city?.name ?? null,
    country: venue?.country?.countryCode ?? null,
    latitude: venue?.location?.latitude ? parseFloat(venue.location.latitude) : null,
    longitude: venue?.location?.longitude ? parseFloat(venue.location.longitude) : null,
    event_date: eventDate ?? new Date().toISOString(),
    presale_start: presale ?? null,
    sale_start: sale ?? null,
    ticket_url: ev.url ?? null,
    status,
    image_url: image ?? null,
    last_synced_at: new Date().toISOString(),
  };
}
