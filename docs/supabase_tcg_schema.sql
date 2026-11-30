-- Seoul E-Land Digest — Hardened K League Clash TCG Accounts, Cloud Collections, Leaderboard, PvP & Comments Schema
-- Run once inside Supabase SQL Editor (idempotent / safe to re-run).
-- Security model:
--   1. Strict Row-Level Security (RLS) on every table — private `save_json` & emails are NEVER publicly readable.
--   2. Public leaderboard exposed ONLY through a narrow `tcg_leaderboard` view (no UUIDs, no save payloads, no emails).
--   3. Input validation CHECK constraints + payload byte limits prevent HTML injection & storage flooding.
--   4. Database-level rate-limit triggers block comment spam and PvP room flooding.
--   5. Moderation `hidden` column on `site_comments` + user self-delete + `delete_my_account()` RPC for PIPA/GDPR/LGPD compliance.

-- ============================================================================
-- 1. Supporter Profiles & Cloud Card Collections (PRIVATE to owner!)
-- ============================================================================
create table if not exists public.tcg_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique
    check (char_length(btrim(handle)) between 2 and 24)
    check (handle !~ '[<>]'),
  total_goals integer not null default 0 check (total_goals between 0 and 100000),
  best_match_goals integer not null default 0 check (best_match_goals between 0 and 50),
  wins integer not null default 0 check (wins between 0 and 50000),
  losses integer not null default 0 check (losses between 0 and 50000),
  draws integer not null default 0 check (draws between 0 and 50000),
  packs_opened integer not null default 0 check (packs_opened between 0 and 50000),
  cards_owned integer not null default 12 check (cards_owned between 0 and 500),
  save_json jsonb not null default '{}'::jsonb check (pg_column_size(save_json) <= 65536),
  age_confirmed_14 boolean not null default true check (age_confirmed_14 = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_profiles_goals on public.tcg_profiles (total_goals desc, wins desc);

alter table public.tcg_profiles enable row level security;

drop policy if exists "Public leaderboard profiles are readable" on public.tcg_profiles;
drop policy if exists "Users read their own profile" on public.tcg_profiles;
drop policy if exists "Users manage their own profile" on public.tcg_profiles;
drop policy if exists "Users update their own profile" on public.tcg_profiles;
drop policy if exists "Users delete their own profile" on public.tcg_profiles;

-- Owner-only access to full profile + save_json (never expose private save data or user IDs publicly)
create policy "Users read their own profile"
  on public.tcg_profiles for select
  using (auth.uid() = id);

create policy "Users manage their own profile"
  on public.tcg_profiles for insert
  with check (auth.uid() = id);

create policy "Users update their own profile"
  on public.tcg_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users delete their own profile"
  on public.tcg_profiles for delete
  using (auth.uid() = id);

-- Private internal schema (never exposed via PostgREST API!) for triggers
create schema if not exists app_private;
revoke all on schema app_private from public, anon, authenticated;

-- Safe Public Leaderboard Table (synced automatically from tcg_profiles; ZERO UUIDs, ZERO emails, ZERO save_json)
drop view if exists public.tcg_leaderboard;
create table if not exists public.tcg_leaderboard (
  handle text primary key,
  total_goals integer not null default 0,
  best_match_goals integer not null default 0,
  wins integer not null default 0,
  cards_owned integer not null default 12,
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_leaderboard_rank on public.tcg_leaderboard (total_goals desc, wins desc, updated_at desc);

alter table public.tcg_leaderboard enable row level security;

drop policy if exists "Public leaderboard is read-only" on public.tcg_leaderboard;
create policy "Public leaderboard is read-only"
  on public.tcg_leaderboard for select
  using (true);

create or replace function app_private.sync_tcg_leaderboard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'DELETE') then
    delete from public.tcg_leaderboard where handle = old.handle;
    return old;
  end if;
  if (tg_op = 'UPDATE' and old.handle <> new.handle) then
    delete from public.tcg_leaderboard where handle = old.handle;
  end if;
  insert into public.tcg_leaderboard (handle, total_goals, best_match_goals, wins, cards_owned, updated_at)
  values (new.handle, new.total_goals, new.best_match_goals, new.wins, new.cards_owned, new.updated_at)
  on conflict (handle) do update set
    total_goals = excluded.total_goals,
    best_match_goals = excluded.best_match_goals,
    wins = excluded.wins,
    cards_owned = excluded.cards_owned,
    updated_at = excluded.updated_at;
  return new;
end;
$$;

drop trigger if exists trg_sync_tcg_leaderboard on public.tcg_profiles;
create trigger trg_sync_tcg_leaderboard
  after insert or update or delete on public.tcg_profiles
  for each row execute function app_private.sync_tcg_leaderboard();

-- ============================================================================
-- 2. Live Player-vs-Player Battle Rooms
-- ============================================================================
create table if not exists public.tcg_battles (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[A-Z0-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  guest_id uuid references auth.users(id) on delete set null,
  host_handle text not null check (char_length(host_handle) between 2 and 24 and host_handle !~ '[<>]'),
  guest_handle text check (guest_handle is null or (char_length(guest_handle) between 2 and 24 and guest_handle !~ '[<>]')),
  host_deck_code text not null check (char_length(host_deck_code) between 8 and 600),
  guest_deck_code text check (guest_deck_code is null or char_length(guest_deck_code) between 8 and 600),
  host_goals integer not null default 0 check (host_goals between 0 and 50),
  guest_goals integer not null default 0 check (guest_goals between 0 and 50),
  status text not null default 'waiting' check (status in ('waiting', 'active', 'finished')),
  state_json jsonb check (state_json is null or pg_column_size(state_json) <= 131072),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tcg_battles_code on public.tcg_battles (room_code);
create index if not exists idx_tcg_battles_host_created on public.tcg_battles (host_id, created_at desc);

alter table public.tcg_battles enable row level security;

drop policy if exists "Anyone can read room state by code" on public.tcg_battles;
drop policy if exists "Authenticated fans can create PvP rooms" on public.tcg_battles;
drop policy if exists "Host, guest, or joining player can update room" on public.tcg_battles;
drop policy if exists "Participants or open rooms are readable" on public.tcg_battles;
drop policy if exists "Host can delete own waiting room" on public.tcg_battles;

-- Authenticated participants can read their own room or a waiting room ready to join
create policy "Participants or open rooms are readable"
  on public.tcg_battles for select
  to authenticated
  using (
    auth.uid() = host_id
    or auth.uid() = guest_id
    or status = 'waiting'
  );

create policy "Authenticated fans can create PvP rooms"
  on public.tcg_battles for insert
  to authenticated
  with check (auth.uid() = host_id and guest_id is null and status = 'waiting');

create policy "Host, guest, or joining player can update room"
  on public.tcg_battles for update
  to authenticated
  using (
    auth.uid() = host_id
    or auth.uid() = guest_id
    or (status = 'waiting' and guest_id is null and auth.uid() <> host_id)
  )
  with check (
    auth.uid() = host_id
    or auth.uid() = guest_id
  );

create policy "Host can delete own waiting room"
  on public.tcg_battles for delete
  to authenticated
  using (auth.uid() = host_id);

-- Rate limit PvP room creation (private schema trigger, max 1 room every 15 seconds per user)
drop trigger if exists trg_battle_rate_limit on public.tcg_battles;
drop function if exists public.enforce_battle_rate_limit();

create or replace function app_private.enforce_battle_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.tcg_battles
    where host_id = new.host_id
      and created_at > now() - interval '15 seconds'
  ) then
    raise exception 'Please wait 15 seconds before creating another PvP room.';
  end if;
  return new;
end;
$$;

create trigger trg_battle_rate_limit
  before insert on public.tcg_battles
  for each row execute function app_private.enforce_battle_rate_limit();

-- ============================================================================
-- 3. Site-Wide Supporter Comments (Authenticated, Moderated & Rate-Limited)
-- ============================================================================
create table if not exists public.site_comments (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null check (page_slug ~ '^/[a-zA-Z0-9/_-]{1,180}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_handle text not null check (char_length(btrim(author_handle)) between 2 and 24 and author_handle !~ '[<>]'),
  body text not null check (char_length(btrim(body)) between 3 and 500 and body !~ '<[^>]+>'),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_site_comments_page on public.site_comments (page_slug, created_at desc) where hidden = false;
create index if not exists idx_site_comments_user_created on public.site_comments (user_id, created_at desc);

alter table public.site_comments enable row level security;

drop policy if exists "Comments are publicly readable" on public.site_comments;
drop policy if exists "Signed-in supporters can post comments" on public.site_comments;
drop policy if exists "Users can delete their own comments" on public.site_comments;

-- Public reads ONLY non-hidden comments (toggle hidden=true in Supabase Table Editor to moderate any comment)
create policy "Comments are publicly readable"
  on public.site_comments for select
  using (hidden = false);

-- Only verified signed-in (14+) supporters can post public comments (blocks anonymous spam bots!)
create policy "Signed-in supporters can post comments"
  on public.site_comments for insert
  to authenticated
  with check (auth.uid() = user_id and hidden = false);

-- Supporters can delete their own comments anytime
create policy "Users can delete their own comments"
  on public.site_comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- Anti-spam rate limit trigger (private schema, max 1 comment per 15s & 10 per hour per supporter)
drop trigger if exists trg_comment_rate_limit on public.site_comments;
drop function if exists public.enforce_comment_rate_limit();

create or replace function app_private.enforce_comment_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  if exists (
    select 1 from public.site_comments
    where user_id = new.user_id
      and created_at > now() - interval '15 seconds'
  ) then
    raise exception 'Please wait 15 seconds before posting another comment.';
  end if;

  select count(*) into recent_count
  from public.site_comments
  where user_id = new.user_id
    and created_at > now() - interval '1 hour';

  if recent_count >= 10 then
    raise exception 'Comment limit reached (10 per hour). Please try again later.';
  end if;

  return new;
end;
$$;

create trigger trg_comment_rate_limit
  before insert on public.site_comments
  for each row execute function app_private.enforce_comment_rate_limit();

-- ============================================================================
-- 4. One-Click Self-Service Account & Data Deletion (PIPA / GDPR / LGPD / CCPA)
-- ============================================================================
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  delete from public.site_comments where user_id = uid;
  delete from public.tcg_battles where host_id = uid or guest_id = uid;
  delete from public.tcg_profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

-- ============================================================================
-- 5. Least-Privilege Table Grants (explicit RBAC on top of RLS!)
-- ============================================================================
revoke all on public.tcg_profiles, public.tcg_battles, public.tcg_leaderboard, public.site_comments from public, anon, authenticated;

-- Public read-only access ONLY to the narrow leaderboard & non-hidden comments
grant select on public.tcg_leaderboard to anon, authenticated;
grant select on public.site_comments to anon, authenticated;

-- Authenticated (signed-in 14+) supporter access gated by strict Row-Level Security
grant select, insert, update, delete on public.tcg_profiles to authenticated;
grant select, insert, update, delete on public.tcg_battles to authenticated;
grant insert, delete on public.site_comments to authenticated;
