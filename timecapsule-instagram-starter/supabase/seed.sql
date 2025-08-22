-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  created_at timestamptz default now()
);

-- Photos
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  taken_at timestamptz,
  uploaded_at timestamptz default now(),
  year int generated always as (extract(year from coalesce(taken_at, uploaded_at))) stored,
  caption text,
  width int,
  height int,
  thumb_path text,
  hash text,
  is_deleted boolean default false
);

-- Albums
create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  year int,
  visibility text check (visibility in ('private','public')) default 'private',
  public_slug text unique,
  cover_photo_id uuid references public.photos(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Join table
create table if not exists public.album_photos (
  album_id uuid references public.albums(id) on delete cascade,
  photo_id uuid references public.photos(id) on delete cascade,
  position int,
  primary key (album_id, photo_id)
);

-- RLS
alter table public.profiles enable row level security;
alter table public.photos enable row level security;
alter table public.albums enable row level security;
alter table public.album_photos enable row level security;

-- Profiles policies
create policy "Users can view own profile" on public.profiles
for select using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
for update using (auth.uid() = id);

-- Photos policies
create policy "Owners can CRUD their photos" on public.photos
for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Albums policies
create policy "Owners can CRUD their albums" on public.albums
for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Public read by slug (function + policy)
create or replace function public.is_public_album(a albums) returns boolean
language sql immutable as $$ select a.visibility = 'public' $$;

-- Allow anonymous read of public albums by slug via PostgREST (use rpc)
-- Safer approach: expose public album via server route using service role; here we allow select by anyone but only WHERE visibility='public'
create policy "Public can read public albums"
on public.albums
for select
using (visibility = 'public');

create policy "Public can read photos referenced by public albums"
on public.photos
for select
using (exists (select 1 from public.album_photos ap join public.albums al on al.id = ap.album_id
               where ap.photo_id = photos.id and al.visibility='public'));

create policy "Owners manage album_photos"
on public.album_photos
for all using (
  exists (select 1 from public.albums al where al.id = album_photos.album_id and al.owner_id = auth.uid())
)
with check (
  exists (select 1 from public.albums al where al.id = album_photos.album_id and al.owner_id = auth.uid())
);

-- Helpful index
create index if not exists photos_owner_year_idx on public.photos(owner_id, year);
create index if not exists albums_owner_idx on public.albums(owner_id);
create index if not exists albums_slug_idx on public.albums(public_slug);
