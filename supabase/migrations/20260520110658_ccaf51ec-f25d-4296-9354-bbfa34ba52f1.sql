
-- =========================================================
-- setlist initial schema
-- =========================================================

-- ===== USER PROFILES =====
create table public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  spotify_id text,
  spotify_account_type text,
  spotify_connected_at timestamptz,
  plz text,
  radius_km integer not null default 50,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

create policy "Profile selbst lesen"
  on public.user_profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Profil selbst aktualisieren"
  on public.user_profiles for update
  to authenticated
  using (auth.uid() = id);

create policy "Profil selbst anlegen"
  on public.user_profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Trigger: Profil bei Signup anlegen
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', null))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== SPOTIFY TOKENS (server-side only) =====
create table public.spotify_tokens (
  user_id uuid primary key references auth.users(id) on delete cascade,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  scope text,
  updated_at timestamptz not null default now()
);

alter table public.spotify_tokens enable row level security;
-- Bewusst KEINE Policies: nur Service-Role darf lesen/schreiben.

-- ===== TOP ARTISTS =====
create table public.user_top_artists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  artist_name text not null,
  artist_spotify_id text not null,
  genres text[] not null default '{}',
  image_url text,
  popularity_score integer,
  time_range text not null,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, artist_spotify_id, time_range)
);

alter table public.user_top_artists enable row level security;

create policy "Eigene Top-Artists lesen"
  on public.user_top_artists for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Top-Artists bearbeiten"
  on public.user_top_artists for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Top-Artists anlegen"
  on public.user_top_artists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Eigene Top-Artists löschen"
  on public.user_top_artists for delete
  to authenticated
  using (auth.uid() = user_id);

-- ===== TOP GENRES =====
create table public.user_top_genres (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  genre_name text not null,
  icon_key text,
  weight integer not null default 0,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, genre_name)
);

alter table public.user_top_genres enable row level security;

create policy "Eigene Genres lesen"
  on public.user_top_genres for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Genres bearbeiten"
  on public.user_top_genres for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Genres anlegen"
  on public.user_top_genres for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Eigene Genres löschen"
  on public.user_top_genres for delete
  to authenticated
  using (auth.uid() = user_id);

-- ===== FOLLOWED ARTISTS =====
create table public.user_followed_artists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  artist_spotify_id text not null,
  artist_name text not null,
  image_url text,
  source text not null default 'spotify_import',
  followed_at timestamptz not null default now(),
  unique (user_id, artist_spotify_id)
);

alter table public.user_followed_artists enable row level security;

create policy "Eigene Follows lesen"
  on public.user_followed_artists for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Follows anlegen"
  on public.user_followed_artists for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Eigene Follows löschen"
  on public.user_followed_artists for delete
  to authenticated
  using (auth.uid() = user_id);

-- ===== CONCERTS (global lesbar) =====
create table public.concerts (
  id uuid primary key default gen_random_uuid(),
  ticketmaster_id text not null unique,
  artist_name text not null,
  venue_name text,
  city text,
  country text,
  latitude double precision,
  longitude double precision,
  event_date timestamptz not null,
  presale_start timestamptz,
  sale_start timestamptz,
  ticket_url text,
  status text not null default 'available',
  image_url text,
  last_synced_at timestamptz not null default now()
);

create index concerts_event_date_idx on public.concerts (event_date);
create index concerts_artist_name_idx on public.concerts (artist_name);

alter table public.concerts enable row level security;

create policy "Konzerte sind für alle Eingeloggten sichtbar"
  on public.concerts for select
  to authenticated
  using (true);
-- Writes nur über Service-Role.

-- ===== SAVED CONCERTS =====
create table public.user_saved_concerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  concert_id uuid not null references public.concerts(id) on delete cascade,
  status text not null default 'interested',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, concert_id)
);

alter table public.user_saved_concerts enable row level security;

create policy "Eigene Merkliste lesen"
  on public.user_saved_concerts for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Merkliste anlegen"
  on public.user_saved_concerts for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Eigene Merkliste bearbeiten"
  on public.user_saved_concerts for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Merkliste löschen"
  on public.user_saved_concerts for delete
  to authenticated
  using (auth.uid() = user_id);

-- ===== NOTIFICATIONS (für später) =====
create table public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  concert_id uuid not null references public.concerts(id) on delete cascade,
  type text not null,
  scheduled_for timestamptz not null,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.user_notifications enable row level security;

create policy "Eigene Benachrichtigungen lesen"
  on public.user_notifications for select
  to authenticated
  using (auth.uid() = user_id);

-- ===== FOLLOWED VENUES (Schema-Stub für später) =====
create table public.user_followed_venues (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  venue_name text not null,
  city text,
  followed_at timestamptz not null default now(),
  unique (user_id, venue_name, city)
);

alter table public.user_followed_venues enable row level security;

create policy "Eigene Venues lesen"
  on public.user_followed_venues for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Eigene Venues anlegen"
  on public.user_followed_venues for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Eigene Venues löschen"
  on public.user_followed_venues for delete
  to authenticated
  using (auth.uid() = user_id);
