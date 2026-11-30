-- Seoul E-Land Digest — K League Clash TCG Accounts, Cloud Collections, Leaderboard & Live PvP Schema
-- Paste and run once inside your Supabase project's SQL Editor.

-- 1. Supporter Profiles & Cloud Card Collections
create table if not exists public.tcg_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (char_length(handle) between 2 and 24),
  total_goals integer not null default 0 check (total_goals >= 0),
  best_match_goals integer not null default 0 check (best_match_goals >= 0),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  draws integer not null default 0 check (draws >= 0),
  packs_opened integer not null default 0 check (packs_opened >= 0),
  cards_owned integer not null default 12 check (cards_owned >= 0),
  save_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_profiles_goals on public.tcg_profiles (total_goals desc, wins desc);

alter table public.tcg_profiles enable row level security;

-- Public leaderboard read (exposes stats & handle; email stays private inside auth.users)
create policy "Public leaderboard profiles are readable"
  on public.tcg_profiles for select
  using (true);

-- Users can insert & update only their own profile
create policy "Users manage their own profile"
  on public.tcg_profiles for insert
  with check (auth.uid() = id);

create policy "Users update their own profile"
  on public.tcg_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Live Player-vs-Player Battle Rooms
create table if not exists public.tcg_battles (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (char_length(room_code) = 6),
  host_id uuid not null references auth.users(id) on delete cascade,
  guest_id uuid references auth.users(id) on delete set null,
  host_handle text not null,
  guest_handle text,
  host_deck_code text not null,
  guest_deck_code text,
  host_goals integer not null default 0,
  guest_goals integer not null default 0,
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  state_json jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_battles_code on public.tcg_battles (room_code);

alter table public.tcg_battles enable row level security;

create policy "Anyone can read room state by code"
  on public.tcg_battles for select
  using (true);

create policy "Authenticated fans can create PvP rooms"
  on public.tcg_battles for insert
  with check (auth.uid() = host_id);

create policy "Host, guest, or joining player can update room"
  on public.tcg_battles for update
  using (
    auth.uid() = host_id
    or auth.uid() = guest_id
    or (status = 'waiting' and guest_id is null)
  );

-- 3. Site-Wide Supporter Comments (linked to Pack & Point Rewards)
create table if not exists public.site_comments (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null,
  user_id uuid references auth.users(id) on delete set null,
  author_handle text not null check (char_length(author_handle) between 1 and 24),
  body text not null check (char_length(body) between 3 and 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_site_comments_page on public.site_comments (page_slug, created_at desc);

alter table public.site_comments enable row level security;

create policy "Comments are publicly readable"
  on public.site_comments for select
  using (true);

create policy "Signed-in supporters can post comments"
  on public.site_comments for insert
  with check (auth.uid() = user_id);
